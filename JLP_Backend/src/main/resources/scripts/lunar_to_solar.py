import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

from lunarcalendar import Converter, Lunar

def lunar_to_solar(year, month, day):
    try:
        # Convert from lunar to solar calendar
        lunar_date = Lunar(year, month, day, isleap=False)  # isleap=False as we don't handle leap months yet
        solar_date = Converter.Lunar2Solar(lunar_date)
        return solar_date.year, solar_date.month, solar_date.day
    except Exception as e:
        sys.stderr.write(f"Error converting date: {e}\n")
        sys.exit(1)

if __name__ == "__main__":
    # Get parameters from command line
    if len(sys.argv) != 4:
        sys.stderr.write("Usage: python lunar_to_solar.py <year> <month> <day>\n")
        sys.exit(1)

    try:
        year = int(sys.argv[1])
        month = int(sys.argv[2])
        day = int(sys.argv[3])

        solar_year, solar_month, solar_day = lunar_to_solar(year, month, day)
        print(f"{solar_year}-{solar_month}-{solar_day}")
    except Exception as e:
        sys.stderr.write(f"Error: {e}\n")
        sys.exit(1)

