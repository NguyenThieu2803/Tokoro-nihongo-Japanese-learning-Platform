import { MessageSquare } from "lucide-react";
import LearnerMenu from "../../../components/UserMenu/LearnerMenu";
import { Button } from "../../../components/ui/button";
import NotificationCenter from "../../../components/Notifications/NotificationCenter";

interface LearnerHeaderProps {
  readonly title?: string;
  readonly isCollapsed?: boolean;
}

function LearnerHeader({}: LearnerHeaderProps) {
  return (
    <header className="fixed top-0 left-0 w-full bg-white shadow-md border-b border-blue-100 px-4 py-3 flex justify-between items-center z-30">
      {/* Left section */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full hover:bg-blue-50 hover:text-blue-600 transition-colors"
        >
          <MessageSquare className="w-5 h-5" />
        </Button>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-4">
        {/* Notification Center Component */}
        <NotificationCenter />

        {/* User Menu */}
        <LearnerMenu />
      </div>
    </header>
  );
}

export default LearnerHeader;
