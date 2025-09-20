import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import MainFooter from "../../PublicLayout/MainFooter/MainFooter";
import LearnerSidebar from "../../LearnerLayout/LearnerSidebar/LearnerSidebar";
import LearnerHeader from "../../LearnerLayout/LearnerHeader/LearnerHeader";

export default function LearnerContent() {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const titles: Record<string, string> = {
    "learner/profile": "Profile",
    "learner/calendar": "Calendar",
    "learner/exams": "Exams",
    "learner/exams/upcoming": "Upcoming Exams",
    "learner/exams/completed": "Completed Exams",
    "learner/exams/results": "Exam Results",
  };

  const getActiveItem = () => {
    const path = location.pathname;
    if (path.startsWith("/learner/exams")) return "exams";
    return path.replace("/learner/", ""); // Remove "/learner/" prefix
  };

  return (
    <div className="flex w-full">
      <LearnerSidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        activeItem={getActiveItem()}
      />
      <div
        className={`flex-1 flex flex-col ${isCollapsed ? "ml-16" : "ml-60"} transition-all duration-300`}
      >
        <LearnerHeader title={titles[location.pathname] || "Learner Dashboard"} isCollapsed={isCollapsed}/>
        <main className="flex-1 bg-white overflow-auto min-h-screen">
          <div className="p-4 mt-16">
            <Outlet />
          </div>
          <div>
            <MainFooter />
          </div>
        </main>
      </div>
    </div>
  );
}
