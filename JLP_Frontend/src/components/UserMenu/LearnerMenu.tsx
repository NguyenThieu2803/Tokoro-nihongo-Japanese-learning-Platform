import { useState, useRef, useEffect } from "react";
import {
  LogOut,
  ChevronRight,
  Pencil,
  Settings,
  UserCog,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AppContext";

export default function LearnerMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { logout, user } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 300);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node)
    ) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      className="relative"
      ref={dropdownRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        className="flex items-center focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-lg font-medium relative">
          {user?.avatar ? (
            <img
              src={user?.avatar || "/placeholder.svg"}
              alt={user?.fullName}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            user?.fullName?.charAt(0) || "U"
          )}
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg z-50 transition-all duration-200 origin-top-right">
          {/* User info section */}
          <div className="p-4 bg-gray-50 rounded-t-lg">
            <div className="flex items-center">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-lg font-medium relative">
                  {user?.avatar ? (
                    <img
                      src={user?.avatar || "/placeholder.svg"}
                      alt={user?.fullName}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    user?.fullName?.charAt(0) || "U"
                  )}
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>
                </div>
              </div>
              <div className="ml-3 flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-base font-medium flex items-center text-gray-900">
                      {user?.fullName}{" "}
                      <ChevronRight className="w-4 h-4 ml-1 text-gray-400" />
                    </h4>
                    <p className="text-sm text-gray-500">Learning Japanese</p>
                  </div>
                  <Link
                    to="/user-profile"
                    className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Menu items */}
          <div className="py-1">
            <Link
              to="/learner"
              className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 duration-300 group transition-colors"
            >
              <UserCog className="w-5 h-5 mr-3 text-gray-500 group-hover:text-indigo-600 group-hover:translate-x-1 transition-transform duration-300" />
              <span>Personalization</span>
            </Link>

            <Link
              to="/become-teacher"
              className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 duration-300 group transition-colors"
            >
              <Settings className="w-5 h-5 mr-3 text-gray-500 group-hover:text-indigo-600 group-hover:translate-x-1 transition-transform duration-300" />
              <span>Become a teacher</span>
            </Link>

            <Link
              to="/wallet-learner"
              className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 duration-300 group transition-colors"
            >
              <Wallet className="w-5 h-5 mr-3 text-gray-500 group-hover:text-indigo-600 group-hover:translate-x-1 transition-transform duration-300" />
              <span>Wallet</span>
            </Link>

            <button
              onClick={logout}
              className="w-full flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-all duration-300 group"
            >
              <LogOut className="w-5 h-5 mr-3 text-gray-500 group-hover:text-indigo-600 transition-colors duration-300" />
              <span className="transform group-hover:translate-x-1 transition-transform duration-300">
                Log Out
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
