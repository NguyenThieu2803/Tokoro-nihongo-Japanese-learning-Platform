import { useAuth } from "../../../context/AppContext";
import NotificationCenter from "../../../components/Notifications/NotificationCenter";

export function TeacherHeader({
  title,
  isCollapsed,
}: {
  title: string;
  isCollapsed: boolean;
}) {
  const { user } = useAuth();
  
  return (
    <header className="sticky top-0 w-full bg-white shadow-sm z-30 h-16">
      <div className="flex h-full items-center px-6 justify-between">
        <div className="flex items-center">
          <div
            className={`${isCollapsed ? "ml-0" : "ml-0"
              } transition-all duration-300 ease-in-out flex items-center`}
          >
            <div className="h-5 w-1 bg-blue-600 rounded-full mr-3"></div>
            <div className="text-gray-500 text-sm">
              Dashboard /{" "}
              <span className="text-blue-600 font-medium">{title}</span>
            </div>
          </div>
        </div>
        
        {/* Right side with notification center */}
        {user && (
          <div className="flex items-center">
            <NotificationCenter />
          </div>
        )}
      </div>
    </header>
  );
}
