import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import MainFooter from "../../PublicLayout/MainFooter/MainFooter";
import { TeacherSidebar } from "../TeacherSidebar/TeacherSidebar";
import { TeacherHeader } from "../TeacherHeader/TeacherHeader";

export default function TeacherContent() {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTitle, setActiveTitle] = useState("Dashboard");

  // Initialize title based on current path when component mounts
  useEffect(() => {
    const path = location.pathname;
    if (path.includes("/teacher/profile")) {
      setActiveTitle("Profile");
    } else if (path.includes("/teacher/packages")) {
      setActiveTitle("Packages");
    } else if (path.includes("/teacher/schedules")) {
      setActiveTitle("Schedule");
    } else if (path.includes("/teacher/assignments")) {
      setActiveTitle("Assignments");
    } else if (path.includes("/teacher/students")) {
      setActiveTitle("Students");
    } else if (path.includes("/teacher/wallet")) {
      setActiveTitle("Wallet");
    }
  }, [location.pathname]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50">
      <TeacherSidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        setActiveTitle={setActiveTitle}
      />
      <div
        className={`flex-1 flex flex-col ${isCollapsed ? "ml-16" : "ml-64"
          } transition-all duration-300`}
      >
        <TeacherHeader title={activeTitle} isCollapsed={isCollapsed} />

        {/* Main content wrapper - more flexible layout */}
        <div className="flex-1 flex flex-col overflow-auto">
          {/* Content area - flexible height */}
          <div className="flex-grow p-2 md:p-3">
            <div className="h-full bg-white rounded-lg shadow-sm p-2 md:p-3 overflow-auto">
              <Outlet />
            </div>
          </div>

          {/* Footer */}
          <MainFooter />
        </div>
      </div>
    </div>
  );
}