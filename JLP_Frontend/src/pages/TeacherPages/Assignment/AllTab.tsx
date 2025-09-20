// AllTab.tsx - Main tabs container
import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

interface Tab {
  name: string;
  path: string;
}

// Main tabs for the assignments page
const tabs: Tab[] = [
  { name: "Question Bank", path: "question-bank" },
  { name: "Exam Management", path: "exam-management" }
];

// Default tab path
const DEFAULT_TAB = "question-bank";

export default function AllTab() {
  const location = useLocation();
  const navigate = useNavigate();

  // Get the current sub-path, defaulting to question-bank
  const pathSegments = location.pathname.split("/");
  const currentSubPath = pathSegments[pathSegments.length - 1];

  // Redirect to default tab if on the root assignment path
  useEffect(() => {
    // Check if we're at the root assignments path with no sub-path
    // or if the current path isn't one of our defined tabs
    const isRoot = pathSegments[pathSegments.length - 1] === "assignments";
    const isValidTab = tabs.some(tab => tab.path === currentSubPath);

    if (isRoot || !isValidTab) {
      navigate(DEFAULT_TAB, { replace: true });
    }
  }, [location.pathname, navigate, pathSegments]);

  return (
    <div className="flex flex-col w-full min-h-screen">
      {/* Fixed tab navigation that stays in place when scrolling */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex space-x-2">
          {tabs.map((tab) => (
            <Link
              key={tab.path}
              to={`${tab.path}`}
              className={`px-4 py-3 font-medium transition-colors ${currentSubPath === tab.path ||
                (currentSubPath === "assignments" && tab.path === DEFAULT_TAB)
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-blue-600 hover:border-b-2 hover:border-blue-300"
                }`}
            >
              {tab.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 flex flex-col overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}