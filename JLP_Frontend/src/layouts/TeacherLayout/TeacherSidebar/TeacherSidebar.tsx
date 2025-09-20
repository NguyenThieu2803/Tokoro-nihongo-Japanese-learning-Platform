import { NavLink, useLocation } from "react-router-dom";
import {
  Calendar,
  ClipboardList,
  Package,
  ChevronLeft,
  ChevronRight,
  Users,
  Home,
  LogOut,
  Wallet,
  UserCircle,
} from "lucide-react";
import { type Dispatch, type SetStateAction, useEffect } from "react";
import logo from "../../../assets/Tokoro-Nihongo.png";
import { useAuth } from "../../../context/AppContext";

interface TeacherSidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: Dispatch<SetStateAction<boolean>>;
  activeItem?: string;
  setActiveTitle?: Dispatch<SetStateAction<string>>;
}

export function TeacherSidebar({
  isCollapsed,
  setIsCollapsed,
  setActiveTitle,
}: TeacherSidebarProps) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");

  // Check if "Assignments" is active
  const isAssignmentsActive = () => {
    return (
      location.pathname === "/teacher/assignments" ||
      location.pathname.startsWith("/teacher/assignments/")
    );
  };

  // Update active title based on current route
  useEffect(() => {
    if (!setActiveTitle) return;

    if (location.pathname.includes("/teacher/profile")) {
      setActiveTitle("Profile");
    } else if (location.pathname.includes("/teacher/packages")) {
      setActiveTitle("Packages");
    } else if (location.pathname.includes("/teacher/schedules")) {
      setActiveTitle("Schedule");
    } else if (location.pathname.includes("/teacher/assignments")) {
      setActiveTitle("Assignments");
    } else if (location.pathname.includes("/teacher/students")) {
      setActiveTitle("Students");
    } else if (location.pathname.includes("/teacher/wallet")) {
      setActiveTitle("Wallet");
    }
  }, [location.pathname, setActiveTitle]);

  return (
    <div
      className={`${isCollapsed ? "w-16" : "w-64"
        } h-screen bg-gradient-to-b from-blue-100 via-blue-50 to-white flex flex-col fixed transition-all duration-300 z-40 shadow-sm border-r border-blue-200`}
    >
      {/* Logo section */}
      <div className="flex flex-col items-center p-4 border-b border-blue-200 bg-white">
        {!isCollapsed ? (
          <>
            <div className="h-12 w-12 rounded-full overflow-hidden shadow-md mb-2 border-2 border-blue-200">
              <img
                src={user?.avatar || logo}
                alt="User Avatar"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="text-center">
              <h3 className="font-semibold text-blue-900">{user?.fullName || "Teacher"}</h3>
              <p className="text-xs text-blue-500 mt-0.5">Japanese Teacher</p>
            </div>
          </>
        ) : (
          <div className="w-full flex justify-center">
            <div className="h-8 w-8 rounded-full overflow-hidden shadow-sm border border-blue-200">
              <img
                src={user?.avatar || logo}
                alt="User Avatar"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}
      </div>

      {/* Sidebar collapse button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 bg-white text-blue-800 rounded-full p-1.5 shadow-md border border-blue-200 hover:bg-blue-50 transition-all"
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Navigation */}
      <div className="flex flex-col flex-1 overflow-y-auto py-6">
        {/* Teacher section */}
        {!isCollapsed && (
          <div className="px-4 mb-3">
            <h3 className="text-xs font-semibold text-blue-800 uppercase tracking-wider">
              MANAGEMENT
            </h3>
          </div>
        )}

        <nav className="space-y-1.5 px-3">
          <NavLink
            to="/teacher/profile"
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "text-blue-800 hover:bg-blue-100"
              } ${isCollapsed ? "justify-center" : ""}`
            }
            onClick={() => setActiveTitle && setActiveTitle("Profile")}
          >
            <UserCircle className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
            {!isCollapsed && <span>Profile</span>}
          </NavLink>

          <NavLink
            to="/teacher/packages"
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "text-blue-800 hover:bg-blue-100"
              } ${isCollapsed ? "justify-center" : ""}`
            }
            onClick={() => setActiveTitle && setActiveTitle("Packages")}
          >
            <Package className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
            {!isCollapsed && <span>Packages</span>}
          </NavLink>

          <NavLink
            to={`/teacher/schedules/${userInfo.userId}`}
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "text-blue-800 hover:bg-blue-100"
              } ${isCollapsed ? "justify-center" : ""}`
            }
            onClick={() => setActiveTitle && setActiveTitle("Schedule")}
          >
            <Calendar className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
            {!isCollapsed && <span>Schedule</span>}
          </NavLink>

          <NavLink
            to="/teacher/assignments"
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${isActive || isAssignmentsActive()
                ? "bg-blue-600 text-white shadow-sm"
                : "text-blue-800 hover:bg-blue-100"
              } ${isCollapsed ? "justify-center" : ""}`
            }
            onClick={() => setActiveTitle && setActiveTitle("Assignments")}
          >
            <ClipboardList className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
            {!isCollapsed && <span>Assignments</span>}
          </NavLink>

          <NavLink
            to="/teacher/students"
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "text-blue-800 hover:bg-blue-100"
              } ${isCollapsed ? "justify-center" : ""}`
            }
            onClick={() => setActiveTitle && setActiveTitle("Students")}
          >
            <Users className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
            {!isCollapsed && <span>Students</span>}
          </NavLink>

          <NavLink
            to="/teacher/wallet"
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "text-blue-800 hover:bg-blue-100"
              } ${isCollapsed ? "justify-center" : ""}`
            }
            onClick={() => setActiveTitle && setActiveTitle("Wallet")}
          >
            <Wallet className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
            {!isCollapsed && <span>Wallet</span>}
          </NavLink>
        </nav>

        {/* Navigation section */}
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
                `flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors ${isActive
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-blue-800 hover:bg-blue-100"
                } ${isCollapsed ? "justify-center" : ""}`
              }
            >
              <Home className={`h-5 w-5 ${isCollapsed ? "" : "mr-3"}`} />
              {!isCollapsed && <span>Home</span>}
            </NavLink>

            <button
              onClick={() => logout()}
              className={`w-full flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors text-white bg-red-500 hover:bg-red-600 ${isCollapsed ? "justify-center" : ""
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
