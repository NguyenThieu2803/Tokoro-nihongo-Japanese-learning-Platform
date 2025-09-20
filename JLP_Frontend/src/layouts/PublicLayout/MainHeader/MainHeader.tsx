import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../context/AppContext";
import {
  Menu,
  X,
  ChevronDown,
  Globe,
  BookOpen,
  MessageSquare,
  Home,
  ImportIcon as Translate,
  FlashlightIcon as FlashIcon,
} from "lucide-react";
import LearnerMenu from "../../../components/UserMenu/LearnerMenu";
import NotificationCenter from "../../../components/Notifications/NotificationCenter";

// Import images
import logo from "../../../assets/Tokoro-Nihongo.png";
import england from "../../../assets/england.png";
import nhat from "../../../assets/nhat.png";
import vietnam from "../../../assets/vietnam.png";

const languages = [
  { code: "en", name: "English", flag: england, googleCode: "en" },
  { code: "vn", name: "Vietnamese", flag: vietnam, googleCode: "vi" },
  { code: "jp", name: "日本語", flag: nhat, googleCode: "ja" },
];

export default function MainHeader() {
  const { i18n } = useTranslation();
  const [isDropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const { user } = useAuth();
  const [isGoogleTranslateReady, setIsGoogleTranslateReady] = useState(false);
  const [googleTranslateError, setGoogleTranslateError] = useState<
    string | null
  >(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeLink, setActiveLink] = useState("/");

  const currentLanguage =
    languages.find((lang) => lang.code === i18n.language) || languages[0];

  // Add global styles to remove focus outlines for mouse users but keep them for keyboard
  useEffect(() => {
    const handleMouseDown = () => {
      document.body.classList.add("using-mouse");
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        document.body.classList.remove("using-mouse");
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);

    // Add the style element
    const style = document.createElement("style");
    style.innerHTML = `
      .using-mouse a:focus, .using-mouse button:focus {
        outline: none !important;
        box-shadow: none !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
      document.head.removeChild(style);
    };
  }, []);

  // Check if Google Translate is ready
  useEffect(() => {
    const checkGoogleTranslate = setInterval(() => {
      if (window.google && window.google.translate) {
        setIsGoogleTranslateReady(true);
        setGoogleTranslateError(null);
        clearInterval(checkGoogleTranslate);
      }
    }, 100);

    const timeout = setTimeout(() => {
      if (!isGoogleTranslateReady) {
        setGoogleTranslateError(
          "Failed to load Google Translate. Please disable ad blockers or allow third-party cookies."
        );
        clearInterval(checkGoogleTranslate);
      }
    }, 5000);

    return () => {
      clearInterval(checkGoogleTranslate);
      clearTimeout(timeout);
    };
  }, [isGoogleTranslateReady]);

  // Add scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);

    // Set active link based on current path
    setActiveLink(window.location.pathname);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Change language and activate Google Translate
  const changeLanguage = (lang: { code: string; googleCode: string }) => {
    if (!isGoogleTranslateReady) {
      setGoogleTranslateError(
        "Google Translate is not ready. Please try again later."
      );
      return;
    }

    // Change language in i18next
    localStorage.setItem("i18nextLng", lang.code);
    i18n.changeLanguage(lang.code);

    // Set googtrans cookie to change language
    const targetLang = lang.googleCode;

    document.cookie = `googtrans=/en/${targetLang}; path=/; domain=${
      import.meta.env.VITE_DOMAIN_TRANS
    }`;

    // Check if googtrans cookie has been set
    const cookies = document.cookie.split(";").map((cookie) => cookie.trim());
    const googtransCookie = cookies.find((cookie) =>
      cookie.startsWith("googtrans=")
    );

    if (!googtransCookie) {
      console.warn("Failed to set googtrans cookie.");
      setGoogleTranslateError(
        "Failed to set language cookie. Please try again."
      );
      return;
    }

    // Reinitialize Google Translate to apply changes
    if (window.google && window.google.translate) {
      document.cookie = `googtrans=/en/${targetLang}; path=/; domain=localhost`;
      window.location.reload();
    } else {
      console.warn("Google Translate is not available.");
      setGoogleTranslateError("Failed to apply translation. Please try again.");
    }

    setDropdownOpen(false);
  };

  // Navigation items with icons
  const navItems = [
    { path: "/", label: "Home", icon: <Home className="w-4 h-4 mr-1" /> },
    {
      path: "/translation",
      label: "Translation",
      icon: <Translate className="w-4 h-4 mr-1" />,
    },
    {
      path: "/flashcards",
      label: "Flashcards",
      icon: <FlashIcon className="w-4 h-4 mr-1" />,
    },
    {
      path: "/reading",
      label: "Reading",
      icon: <BookOpen className="w-4 h-4 mr-1" />,
    },
    {
      path: "/community",
      label: "Community",
      icon: <MessageSquare className="w-4 h-4 mr-1" />,
    },
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-sm shadow-md"
          : "bg-white shadow-sm"
      }`}
      aria-label="Main navigation"
    >
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link
              to="/"
              className="flex items-center"
              onClick={() => setActiveLink("/")}
            >
              <span className="sr-only">Tokoro Nihongo</span>
              <img
                src={logo || "/placeholder.svg"}
                alt="Tokoro Nihongo Logo"
                className="h-10 w-auto transition-transform duration-300 hover:scale-105"
              />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:gap-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setActiveLink(item.path)}
                className={`group relative flex items-center text-sm font-medium transition-colors duration-200 focus:outline-none ${
                  activeLink === item.path
                    ? "text-blue-600"
                    : "text-gray-700 hover:text-blue-500"
                }`}
              >
                {item.icon}
                {item.label}
                {activeLink === item.path && (
                  <span className="absolute -bottom-[18px] left-0 h-0.5 w-full bg-blue-500"></span>
                )}
                <span className="absolute -bottom-[18px] left-0 h-0.5 w-0 bg-blue-500 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            ))}
          </div>

          {/* Desktop Right Section: Language & Auth */}
          <div className="hidden lg:flex lg:items-center lg:gap-x-6">
            {/* Notification Center Component */}
            {user && <NotificationCenter />}

            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!isDropdownOpen)}
                className="group flex items-center rounded-full p-1 transition-all duration-200 hover:bg-gray-100"
                aria-expanded={isDropdownOpen}
                aria-haspopup="true"
              >
                <img
                  src={currentLanguage.flag || "/placeholder.svg"}
                  alt={currentLanguage.name}
                  className="h-6 w-6 rounded-full object-cover ring-1 ring-gray-200 transition-all duration-200 group-hover:ring-blue-300"
                />
                <Globe className="ml-1 h-4 w-4 text-gray-500 transition-colors duration-200 group-hover:text-blue-500" />
                <ChevronDown
                  className={`ml-1 h-4 w-4 text-gray-500 transition-all duration-200 group-hover:text-blue-500 ${
                    isDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Language Dropdown */}
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang)}
                      className="flex w-full items-center px-4 py-2 text-left text-sm text-gray-700 transition-colors duration-150 hover:bg-gray-50 hover:text-blue-600"
                      disabled={!isGoogleTranslateReady}
                    >
                      <img
                        src={lang.flag || "/placeholder.svg"}
                        alt={lang.name}
                        className="mr-3 h-5 w-5 rounded-full object-cover"
                      />
                      <span>{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Google Translate Error */}
              {googleTranslateError && (
                <div className="absolute right-0 mt-2 w-64 rounded-md bg-red-50 p-3 text-xs text-red-700 shadow-md">
                  <p className="font-medium">Translation Error</p>
                  <p>{googleTranslateError}</p>
                </div>
              )}
            </div>

            {/* Auth Buttons or User Menu */}
            {!user ? (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-700 transition-colors duration-200 hover:text-blue-600"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-blue-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Register
                </Link>
              </div>
            ) : (
              <LearnerMenu />
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-gray-700 transition-colors duration-200 hover:bg-gray-100 hover:text-blue-600 focus:outline-none"
              aria-expanded={isMobileMenuOpen}
            >
              <span className="sr-only">
                {isMobileMenuOpen ? "Close menu" : "Open menu"}
              </span>
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </nav>
      {/* Right section */}

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden">
          <div className="space-y-1 px-2 pb-3 pt-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => {
                  setActiveLink(item.path);
                  setIsMobileMenuOpen(false);
                }}
                className={`flex items-center rounded-md px-3 py-2 text-base font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                  activeLink === item.path
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-700 hover:bg-gray-50 hover:text-blue-500"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </div>

          {/* Mobile Notifications */}
          {user && (
            <div className="px-4 py-2 border-t border-gray-200">
              <NotificationCenter />
            </div>
          )}

          {/* Mobile Language Selector */}
          <div className="border-t border-gray-200 px-4 py-3">
            <div className="mb-3">
              <p className="text-xs font-medium text-gray-500">
                Select Language
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang)}
                    className={`flex items-center rounded-full px-3 py-1.5 text-sm ${
                      currentLanguage.code === lang.code
                        ? "bg-blue-50 text-blue-600 ring-1 ring-blue-200"
                        : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                    disabled={!isGoogleTranslateReady}
                  >
                    <img
                      src={lang.flag || "/placeholder.svg"}
                      alt={lang.name}
                      className="mr-2 h-4 w-4 rounded-full"
                    />
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Auth */}
            {!user ? (
              <div className="mt-4 flex flex-col space-y-2">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="rounded-md bg-gray-100 px-4 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-200"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="rounded-md bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
                >
                  Register
                </Link>
              </div>
            ) : (
              <div className="mt-3">
                <LearnerMenu />
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
