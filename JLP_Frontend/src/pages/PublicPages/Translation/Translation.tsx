import type React from "react";
import { useSearchParams } from "react-router-dom";
import Translator from "../Translator/translator";
import NameConvertion from "../NameConvertion/NameConvertion";
import { FaLanguage, FaBook, FaUserEdit } from "react-icons/fa";
import DictionarySearch from "../Dictionary/WordList";

// Tab interface definition
interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const Translation = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "translator";

  // Define our tabs
  const tabs: Tab[] = [
    {
      id: "translator",
      label: "Text Translation",
      icon: <FaLanguage className="text-xl" />,
      description: "Translate text between multiple languages",
    },
    {
      id: "dictionary",
      label: "Dictionary",
      icon: <FaBook className="text-lg" />,
      description: "Look up Japanese words and kanji",
    },
    {
      id: "name-conversion",
      label: "Name to Katakana",
      icon: <FaUserEdit className="text-lg" />,
      description: "Convert your name to Japanese characters",
    },
  ];

  // Change tab and update URL
  const handleTabChange = (tabId: string) => {
    setSearchParams({ tab: tabId });
  };

  const activeTabInfo = tabs.find((tab) => tab.id === activeTab);

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-slate-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8">
        {/* Japanese-inspired decorative elements */}
        <div className="absolute top-0 left-0 w-full h-16 bg-gradient-to-r from-red-500/10 to-transparent"></div>
        <div className="absolute top-0 right-0 w-16 h-screen bg-gradient-to-b from-cyan-500/10 to-transparent"></div>

        <div className="relative">
          <h1 className="text-4xl font-bold text-center text-slate-800 mb-2 mt-8 flex items-center justify-center">
            <span className="relative">
              日本語ツール
              <span className="absolute -bottom-1 left-0 w-full h-1 bg-red-500 rounded-full"></span>
            </span>
          </h1>
          <h2 className="text-2xl font-medium text-center text-slate-700 mb-3">
            Japanese Language Tools
          </h2>

          <p className="text-center text-slate-600 max-w-2xl mx-auto mb-10 italic">
            {activeTabInfo?.description ||
              "Enhance your Japanese language skills with our translation tools"}
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-2 flex flex-wrap md:flex-nowrap border border-slate-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`px-5 py-3.5 rounded-xl flex items-center space-x-3 transition-all duration-300 ease-in-out 
                    ${
                      activeTab === tab.id
                        ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md transform -translate-y-0.5"
                        : "text-slate-700 hover:bg-slate-100 hover:text-red-600"
                    } m-1 w-full md:w-auto justify-center`}
              >
                <span
                  className={`${activeTab === tab.id ? "animate-pulse" : ""}`}
                >
                  {tab.icon}
                </span>
                <span
                  className={`font-medium ${
                    activeTab === tab.id ? "tracking-wide" : ""
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-slate-200 transition-all duration-500 transform hover:shadow-2xl">
          <div className="p-1">
            {/* Decorative Japanese pattern top border */}
            <div className="h-2 w-full bg-gradient-to-r from-red-500 via-slate-400 to-cyan-500 rounded-t-xl"></div>

            <div className="p-4">
              {activeTab === "translator" && <Translator />}
              {activeTab === "dictionary" && <DictionarySearch />}
              {activeTab === "name-conversion" && <NameConvertion />}
            </div>
          </div>
        </div>

        {/* Footer with Japanese-inspired design */}
        <div className="mt-12 text-center text-slate-500 text-sm">
          <div className="flex justify-center space-x-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <div className="w-2 h-2 rounded-full bg-slate-400"></div>
            <div className="w-2 h-2 rounded-full bg-cyan-500"></div>
          </div>
          <p>日本語を学ぶ旅をお楽しみください</p>
          <p className="text-xs mt-1">Enjoy your journey learning Japanese</p>
        </div>
      </div>
    </div>
  );
};

export default Translation;
