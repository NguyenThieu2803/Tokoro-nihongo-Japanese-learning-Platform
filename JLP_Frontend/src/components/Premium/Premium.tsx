
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/ui/dialog";

// Component modal thông báo premium
interface PremiumNotificationModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PremiumNotificationModal: React.FC<PremiumNotificationModalProps> = ({ isOpen, onOpenChange }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 py-4 flex flex-row items-center justify-between border-b">
          <DialogTitle className="text-lg font-medium">Thông báo</DialogTitle>
        </DialogHeader>
        <div className="px-6 py-4 border-b">
          <p className="text-base">Bạn cần nâng cấp lên bản premium để có thể sử dụng tính năng này</p>
        </div>
        <div className="px-6 py-4 flex justify-end">
          <Button className="bg-blue-600 hover:bg-blue-700">Nâng cấp</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};