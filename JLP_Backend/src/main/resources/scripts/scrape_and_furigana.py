import requests
import pymysql
from bs4 import BeautifulSoup
import time
import re
import json
import yaml
import argparse
import os
import sys
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')
# ======================= PyYAML + CLI Config =======================

def parse_jdbc_url(jdbc_url):
    """Parse a JDBC URL to extract host, port, and database name."""
    pattern = r'jdbc:mysql://([^:/]+):(\d+)/([^?]+)'
    match = re.search(pattern, jdbc_url)
    if not match:
        raise ValueError("Invalid JDBC URL format.")
    host, port, database = match.groups()
    return host, int(port), database

def load_config_from_yml(yml_path):
    """Load database connection details from the application.yml file."""
    if not os.path.exists(yml_path):
        raise FileNotFoundError(f"Config file not found: {yml_path}")

    with open(yml_path, "r") as file:
        config = yaml.safe_load(file)

    if not config or "spring" not in config or "datasource" not in config["spring"]:
        raise KeyError(f"'spring.datasource' section missing in {yml_path}")

    datasource = config["spring"]["datasource"]
    if not all(key in datasource for key in ["url", "username", "password"]):
        raise KeyError(f"'datasource' must contain 'url', 'username', and 'password' keys")

    jdbc_url = datasource["url"]
    username = datasource["username"]
    password = datasource["password"]

    host, port, database = parse_jdbc_url(jdbc_url)

    return {
        "host": host,
        "user": username,
        "password": password,
        "database": database,
        "port": port,
        "cursorclass": pymysql.cursors.DictCursor,
        "charset": "utf8mb4"
    }

# ======================= Configuration =======================
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)..."
}
ASAHI_URL = "https://www.asahi.com/"
MAX_ARTICLES = 9

# =================== Function to Generate Furigana ===================
def get_furigana(text):
    """Generate furigana for Japanese kanji using Jisho API."""
    words = re.findall(r'[一-龯]+', text)
    furigana_map = {}
    for word in set(words):
        url = f"https://jisho.org/api/v1/search/words?keyword={word}"
        try:
            response = requests.get(url, timeout=5)
            response.raise_for_status()
            data = response.json()
            if data['data']:
                japanese = data['data'][0]['japanese'][0]
                kanji = japanese.get('word', word)
                furigana = japanese.get('reading', word)
                furigana_map[kanji] = furigana
        except Exception:
            pass
    return json.dumps(furigana_map, ensure_ascii=False)

# ==================== Function to Scrape and Process News ====================
def scrape_and_process_news(DB_CONFIG):
    """Scrape news articles, save them to DB, then update with furigana."""
    try:
        db = pymysql.connect(**DB_CONFIG)
    except Exception as e:
        print(f"Failed to connect to database: {e}")
        return

    try:
        response = requests.get(ASAHI_URL, headers=HEADERS)
        response.encoding = "utf-8"

        if response.status_code != 200:
            print(f"Error accessing homepage: {response.status_code}")
            return

        soup = BeautifulSoup(response.text, "html.parser")
        articles = soup.find_all("a", href=True)

        count = 0
        article_ids = []
        with db.cursor() as cursor:
            # Step 1: Scrape and save articles to DB
            for article in articles:
                if count >= MAX_ARTICLES:
                    break

                title = article.get_text(strip=True)
                link = article["href"]

                if not title or "/articles/" not in link:
                    continue

                if not link.startswith("https"):
                    link = "https://www.asahi.com" + link

                try:
                    article_res = requests.get(link, headers=HEADERS)
                    article_res.encoding = "utf-8"
                    if article_res.status_code != 200:
                        continue

                    article_soup = BeautifulSoup(article_res.text, "html.parser")
                    content_elements = article_soup.find_all("p")
                    content = "\n".join([p.get_text(strip=True) for p in content_elements]) if content_elements else ""

                    image_element = article_soup.find("img")
                    image_url = image_element["src"] if image_element else None

                    category_element = article_soup.find("div", class_="category")
                    category = category_element.get_text(strip=True) if category_element else None

                    # Save article to DB without furigana first
                    sql_insert = """
                        INSERT INTO news (title, content, image_url, category, created_at)
                        VALUES (%s, %s, %s, %s, NOW())
                    """
                    cursor.execute(sql_insert, (title, content, image_url, category))
                    db.commit()
                    article_id = cursor.lastrowid  # Get the ID of the inserted row
                    article_ids.append((article_id, title, content))
                    count += 1
                    print(f"Saved article {count}/{MAX_ARTICLES}: {title}")
                    time.sleep(1)

                except Exception as e:
                    print(f"Error processing article: {e}")

            # Step 2: Update articles with furigana
            for article_id, title, content in article_ids:
                try:
                    furigana_json = get_furigana(title + " " + content)
                    sql_update = """
                        UPDATE news
                        SET furigana_json = %s
                        WHERE id = %s
                    """
                    cursor.execute(sql_update, (furigana_json, article_id))
                    db.commit()
                    print(f"Updated furigana for article ID {article_id}")
                except Exception as e:
                    print(f"Error updating furigana for article ID {article_id}: {e}")

    finally:
        db.close()
        print("Finished processing all articles.")

# =================== Run Script ===================
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Scrape news from Asahi and store in DB")
    parser.add_argument("--config", type=str, default="application.yml", help="Path to application.yml config file")
    args = parser.parse_args()

    print("Starting news scraping...")
    try:
        DB_CONFIG = load_config_from_yml(args.config)
        scrape_and_process_news(DB_CONFIG)
    except Exception as ex:
        print(f"Error: {ex}")
