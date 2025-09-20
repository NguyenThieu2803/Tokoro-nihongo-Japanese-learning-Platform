import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Calendar,
  ClipboardList,
  Home,
  ChevronLeft,
  ChevronRight,
  Blocks,
  LogOut,
} from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import logo from "../../../assets/Tokoro-Nihongo.png";

interface LearnerSidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: Dispatch<SetStateAction<boolean>>;
  activeItem?: string;
}

const handleLogout = () => {
  // Remove userData from localStorage
  localStorage.removeItem("userData");
  // Also remove any auth tokens if present
  localStorage.removeItem("authToken");
  // Redirect to login page or homepage
  window.location.href = "/login";
};

function LearnerSidebar({ isCollapsed, setIsCollapsed }: LearnerSidebarProps) {
  const location = useLocation();
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");

  // Check if "Exams" is active
  const isExamsActive = () => {
    return (
      location.pathname === "/exams" || location.pathname.startsWith("/exams/")
    );
  };

  return (
    <div
      className={`${
        isCollapsed ? "w-16" : "w-64"
      } h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col fixed transition-all duration-300 z-40 shadow-sm`}
    >
      {/* Logo section */}
      <div className="flex items-center p-4 border-b border-blue-100 bg-white bg-opacity-70">
        {!isCollapsed ? (
          <Link to="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-full overflow-hidden shadow-sm">
              <img
                src={logo}
                alt="Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="font-mono font-bold text-blue-800 text-lg">
              TOKORO
            </span>
          </Link>
        ) : (
          <div className="w-full flex justify-center">
            <div className="h-8 w-8 rounded-full overflow-hidden shadow-sm">
              <img
                src={logo}
                alt="Logo"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}
      </div>

      {/* Sidebar collapse button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 bg-white text-blue-800 rounded-full p-1.5 shadow-md border border-blue-100 hover:bg-blue-50 transition-all"
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {/* Navigation */}
      <div className="flex flex-col flex-1 overflow-y-auto py-6">
        {/* Learner section */}
        {!isCollapsed && (
          <div className="px-4 mb-3">
            <h3 className="text-xs font-semibold text-blue-800 uppercase tracking-wider">
              PERSONALIZE
            </h3>
          </div>
        )}

        <nav className="space-y-1.5 px-3">
          <NavLink
            to={`/learner/calendar/${userInfo.userId}`}
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${
                isActive
                  ? "text-white bg-blue-800 font-medium shadow-sm"
                  : "text-slate-700 hover:bg-white hover:bg-opacity-70"
              } ${isCollapsed ? "justify-center" : ""}`
            }
          >
            <Calendar className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
            {!isCollapsed && <span>Calendar</span>}
          </NavLink>

          <NavLink
            to="exams"
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${
                isActive || isExamsActive()
                  ? "text-white bg-blue-800 font-medium shadow-sm"
                  : "text-slate-700 hover:bg-white hover:bg-opacity-70"
              } ${isCollapsed ? "justify-center" : ""}`
            }
          >
            <ClipboardList className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
            {!isCollapsed && <span>Exams</span>}
          </NavLink>

          <NavLink
            to="class-rooms"
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${
                isActive
                  ? "text-white bg-blue-800 font-medium shadow-sm"
                  : "text-slate-700 hover:bg-white hover:bg-opacity-70"
              } ${isCollapsed ? "justify-center" : ""}`
            }
          >
            <Blocks className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
            {!isCollapsed && <span>Courses</span>}
          </NavLink>
        </nav>

        {/* Settings section */}
        <div className="mt-auto">
          {!isCollapsed && (
            <div className="px-4 mb-2 mt-6">
              <h3 className="text-xs font-semibold text-blue-800 uppercase tracking-wider">
                NAVIGATION
              </h3>
            </div>
          )}

          <nav className="space-y-1.5 px-3 pb-4">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${
                  isActive
                    ? "text-white bg-blue-800 font-medium shadow-sm"
                    : "text-slate-700 hover:bg-white hover:bg-opacity-70"
                } ${isCollapsed ? "justify-center" : ""}`
              }
            >
              <Home className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
              {!isCollapsed && <span>Home</span>}
            </NavLink>

            <button
              onClick={handleLogout}
              className={`w-full flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors text-white bg-red-500 hover:bg-red-600 ${
                isCollapsed ? "justify-center" : ""
              }`}
            >
              <LogOut className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
              {!isCollapsed && <span>Logout</span>}
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}

export default LearnerSidebar;
