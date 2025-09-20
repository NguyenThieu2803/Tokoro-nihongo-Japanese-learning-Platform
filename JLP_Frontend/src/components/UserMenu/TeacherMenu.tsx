"use client";

import { useState, useRef, useEffect } from "react";
import { LogOut } from "lucide-react";
import { Card, CardContent } from "../ui/Card";
import { useAuth } from "../../context/AppContext";

export default function TeacherMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<string | null>(null);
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

  const handleItemClick = (item: string) => {
    setActiveItem(item);
    // Reset active state after animation completes
    setTimeout(() => {
      setActiveItem(null);
    }, 300);
  };

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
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
      <div className="flex items-center space-x-4">
        {/* Notification Bell */}

        {/* User Avatar */}
        <div className="cursor-pointer flex items-center">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg font-semibold relative shadow-sm">
            {user?.avatar ? (
              <div className="relative">
                <img
                  src={user?.avatar}
                  alt={user?.fullName}
                  className="w-10 h-10 object-cover rounded-full"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                {user?.fullName?.charAt(0) || "T"}
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className={`absolute right-0 mt-2 w-72 shadow-lg z-50 transition-all duration-300 ${
          isOpen
            ? "opacity-100 transform translate-y-0"
            : "opacity-0 pointer-events-none transform -translate-y-2"
        }`}
      >
        <Card className="bg-white rounded-lg overflow-hidden shadow-md">
          <CardContent className="p-0">
            <div className="p-4 bg-blue-50 rounded-t-lg">
              <div className="flex items-center">
                <div className="relative">
                  {user?.avatar ? (
                    <div className="relative">
                      <img
                        src={user?.avatar}
                        alt={user?.fullName}
                        className="w-12 h-12 object-cover rounded-full"
                      />
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white text-xl font-semibold">
                      {user?.fullName?.charAt(0) || "T"}
                    </div>
                  )}
                </div>
                <div className="ml-3 flex-1">
                  <h4 className="text-lg font-semibold text-gray-800">
                    {user?.fullName || "Teacher Demo"}
                  </h4>
                  <p className="text-sm text-gray-500">Japanese Teacher</p>
                </div>
              </div>
            </div>

            <div className="py-1">
              <button
                className={`flex items-center px-4 py-3 w-full cursor-pointer text-red-600 transition-all duration-200 ${
                  activeItem === "logout"
                    ? "bg-red-50 scale-[0.99]"
                    : "hover:bg-red-50"
                }`}
                onClick={() => {
                  handleItemClick("logout");
                  logout();
                }}
              >
                <LogOut className="w-5 h-5 mr-3" />
                <span className="font-medium">Log Out</span>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
