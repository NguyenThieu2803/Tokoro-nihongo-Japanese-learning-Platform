import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../components/ui/dialog";
import { Textarea } from "../../../components/ui/textarea";
import { Loader2 } from "lucide-react";

interface RejectDialogProps {
  showRejectDialog: boolean;
  setShowRejectDialog: (show: boolean) => void;
  rejectReason: string;
  setRejectReason: (reason: string) => void;
  rejectLoading: boolean;
  handleConfirmReject: () => void;
}

export default function RejectDialog({
  showRejectDialog,
  setShowRejectDialog,
  rejectReason,
  setRejectReason,
  rejectLoading,
  handleConfirmReject,
}: RejectDialogProps) {
  return (
    <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reject Withdrawal Request</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Textarea
            placeholder="Enter rejection reason..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            disabled={rejectLoading}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirmReject}
            disabled={!rejectReason.trim() || rejectLoading}
          >
            {rejectLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Confirm"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
