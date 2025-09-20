import React, { useEffect, useState } from "react";
import { getAllNews } from "../../../apis/publicPortalApis";
import { Button } from "@headlessui/react";

interface NewsItem {
  id: number;
  title: string;
  content: string;
  image_url: string;
  furigana_json: string;
  created_at: string;
}

const Reading: React.FC = () => {
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [showFurigana, setShowFurigana] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 6;

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const data = await getAllNews();
        if (data.success) {
          setNewsList(data.result);
        }
      } catch (err) {
        console.error("Error fetching news:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  const renderFurigana = (text: string, furigana: Record<string, string>) => {
    if (!furigana || Object.keys(furigana).length === 0) {
      return text;
    }

    const sortedKanjis = Object.keys(furigana).sort(
      (a, b) => b.length - a.length
    );
    const processedRanges: [number, number][] = [];
    const result: React.ReactNode[] = [];
    let lastProcessedIndex = 0;

    for (let i = 0; i < text.length; i++) {
      if (processedRanges.some(([start, end]) => i >= start && i < end)) {
        continue;
      }

      let matched = false;
      for (const kanji of sortedKanjis) {
        if (text.substring(i, i + kanji.length) === kanji) {
          if (i > lastProcessedIndex) {
            result.push(
              <span key={`text-${lastProcessedIndex}`}>
                {text.substring(lastProcessedIndex, i)}
              </span>
            );
          }

          result.push(
            <ruby
              key={`ruby-${i}`}
              className={`${
                showFurigana
                  ? "bg-gradient-to-r from-amber-50 to-amber-100 rounded px-1"
                  : ""
              }`}
            >
              {kanji}
              <rt
                className={`${
                  showFurigana ? "text-xs font-medium text-blue-700" : "hidden"
                }`}
              >
                {furigana[kanji]}
              </rt>
            </ruby>
          );

          processedRanges.push([i, i + kanji.length]);
          lastProcessedIndex = i + kanji.length;
          matched = true;
          break;
        }
      }

      if (matched) {
        i = lastProcessedIndex - 1;
      }
    }

    if (lastProcessedIndex < text.length) {
      result.push(
        <span key={`text-end-${lastProcessedIndex}`}>
          {text.substring(lastProcessedIndex)}
        </span>
      );
    }

    return result;
  };

  const safeParseFurigana = (jsonString: string): Record<string, string> => {
    try {
      if (!jsonString) return {};
      const parsed = JSON.parse(jsonString);
      return typeof parsed === "object" ? parsed : {};
    } catch (error) {
      console.error("Error parsing furigana JSON:", error);
      return {};
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    } catch {
      return dateString;
    }
  };

  const openNewsDetail = (news: NewsItem) => {
    setSelectedNews(news);
    document.body.style.overflow = "hidden";
  };

  const closeNewsDetail = () => {
    setSelectedNews(null);
    document.body.style.overflow = "auto";
  };

  const toggleFurigana = () => {
    setShowFurigana((prev) => !prev);
  };

  // Pagination functions
  const totalPages = Math.ceil(newsList.length / itemsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Get current page items
  const currentItems = newsList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-white to-slate-100">
        <div className="text-center">
          <div className="flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-l-transparent rounded-full animate-spin"></div>
          </div>
          <p className="mt-4 text-lg font-medium text-slate-700">
            Loading news...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="relative">
            <h1 className="text-3xl md:text-4xl font-bold text-blue-900 pb-2">
              Latest News
            </h1>
            <div className="absolute bottom-0 left-0 w-32 h-1 bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full"></div>
          </div>

          <div className="flex items-center bg-white p-2 px-4 rounded-full shadow-md">
            <span className="mr-3 text-gray-700 font-medium">
              Show Furigana
            </span>
            <Button
              onClick={toggleFurigana}
              className={`relative inline-flex items-center h-7 rounded-full w-14 transition-colors duration-300 ease-in-out ${
                showFurigana
                  ? "bg-gradient-to-r from-blue-500 to-indigo-600"
                  : "bg-gray-300"
              }`}
              role="switch"
              aria-checked={showFurigana}
            >
              <span className="sr-only">Toggle Furigana</span>
              <span
                className={`inline-block w-5 h-5 transform bg-white rounded-full shadow-md transition-transform duration-300 ease-in-out ${
                  showFurigana ? "translate-x-8" : "translate-x-1"
                }`}
              />
            </Button>
          </div>
        </div>

        {newsList.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center border border-slate-100">
            <svg
              className="w-16 h-16 mx-auto text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9.172 16.172a4 4 0 015.656 0M12 14a2 2 0 100-4 2 2 0 000 4z"
              ></path>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
            <p className="mt-4 text-lg text-slate-600 font-medium">
              No news to display.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentItems.map((item) => {
                const furiganaData = safeParseFurigana(item.furigana_json);

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group border border-slate-100 shadow-md"
                  >
                    {item.image_url && (
                      <div className="relative h-52 overflow-hidden">
                        <img
                          src={
                            item.image_url.startsWith("http")
                              ? item.image_url
                              : `https:${item.image_url}`
                          }
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </div>
                    )}

                    <div className="p-6">
                      <div className="flex items-center mb-3 gap-2">
                        <span className="inline-block bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs px-3 py-1 rounded-full">
                          News
                        </span>
                        <time className="text-xs text-slate-500 font-medium flex items-center">
                          <svg
                            className="w-3.5 h-3.5 mr-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            ></path>
                          </svg>
                          {formatDate(item.created_at)}
                        </time>
                      </div>

                      <h2 className="text-xl font-bold mb-3 text-slate-800 leading-tight">
                        {renderFurigana(item.title, furiganaData)}
                      </h2>

                      <div className="mt-4 text-slate-700 line-clamp-3 text-sm font-medium border-l-4 border-blue-500 pl-3 py-1">
                        {renderFurigana(item.content, furiganaData)}
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100">
                        <button
                          onClick={() => openNewsDetail(item)}
                          className="group/btn text-blue-600 hover:text-blue-700 text-sm font-semibold inline-flex items-center bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-full transition-colors duration-300"
                        >
                          Read more
                          <svg
                            className="w-4 h-4 ml-1 transform transition-transform duration-300 group-hover/btn:translate-x-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M14 5l7 7m0 0l-7 7m7-7H3"
                            ></path>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex justify-center">
                <div className="inline-flex items-center bg-white rounded-lg shadow-md">
                  <button
                    onClick={() =>
                      handlePageChange(Math.max(1, currentPage - 1))
                    }
                    disabled={currentPage === 1}
                    className={`px-4 py-2 text-sm border-r border-gray-200 ${
                      currentPage === 1
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-blue-600 hover:bg-blue-50"
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 19l-7-7 7-7"
                      ></path>
                    </svg>
                  </button>

                  {Array.from({ length: totalPages }).map((_, index) => (
                    <button
                      key={index}
                      onClick={() => handlePageChange(index + 1)}
                      className={`px-4 py-2 text-sm font-medium ${
                        currentPage === index + 1
                          ? "bg-blue-500 text-white"
                          : "text-blue-600 hover:bg-blue-50"
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}

                  <button
                    onClick={() =>
                      handlePageChange(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages}
                    className={`px-4 py-2 text-sm ${
                      currentPage === totalPages
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-blue-600 hover:bg-blue-50"
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 5l7 7-7 7"
                      ></path>
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* News detail modal */}
      {selectedNews && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex justify-center items-center p-4 transition-opacity duration-300">
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto animate-fadeIn"
            style={{ animationDuration: "0.3s" }}
          >
            <div className="p-6 md:p-8">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl md:text-3xl font-bold text-slate-800 leading-tight">
                  {renderFurigana(
                    selectedNews.title,
                    safeParseFurigana(selectedNews.furigana_json)
                  )}
                </h2>
                <button
                  onClick={closeNewsDetail}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-full transition-colors duration-200"
                  aria-label="Close"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    ></path>
                  </svg>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4 pb-4 border-b border-slate-200">
                <div className="text-sm text-slate-500 font-medium flex items-center">
                  <svg
                    className="w-4 h-4 mr-2 text-blue-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    ></path>
                  </svg>
                  <time>{formatDate(selectedNews.created_at)}</time>
                </div>

                <div className="flex items-center bg-slate-100 p-2 px-4 rounded-full">
                  <span className="mr-3 text-slate-700 font-medium">
                    Show Furigana
                  </span>
                  <Button
                    onClick={toggleFurigana}
                    className={`relative inline-flex items-center h-7 rounded-full w-14 transition-colors duration-300 ease-in-out ${
                      showFurigana
                        ? "bg-gradient-to-r from-blue-500 to-indigo-600"
                        : "bg-gray-300"
                    }`}
                    role="switch"
                    aria-checked={showFurigana}
                  >
                    <span className="sr-only">Toggle Furigana</span>
                    <span
                      className={`inline-block w-5 h-5 transform bg-white rounded-full shadow-md transition-transform duration-300 ease-in-out ${
                        showFurigana ? "translate-x-8" : "translate-x-1"
                      }`}
                    />
                  </Button>
                </div>
              </div>

              {selectedNews.image_url && (
                <div className="mb-6 max-w-2xl mx-auto">
                  <div className="relative rounded-xl overflow-hidden shadow-lg">
                    <img
                      src={
                        selectedNews.image_url.startsWith("http")
                          ? selectedNews.image_url
                          : `https:${selectedNews.image_url}`
                      }
                      alt={selectedNews.title}
                      className="w-full h-auto"
                    />
                    <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-xl pointer-events-none"></div>
                  </div>
                </div>
              )}

              <div className="prose max-w-none text-slate-800 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl shadow-sm border border-blue-100 font-medium">
                {renderFurigana(
                  selectedNews.content,
                  safeParseFurigana(selectedNews.furigana_json)
                )}
              </div>

              <div className="mt-8 pt-4 border-t border-slate-200 flex justify-end">
                <button
                  onClick={closeNewsDetail}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-medium shadow-md hover:shadow-lg flex items-center"
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    ></path>
                  </svg>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reading;
