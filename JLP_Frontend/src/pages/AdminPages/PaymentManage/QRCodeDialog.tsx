import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../components/ui/dialog";
import { Loader2 } from "lucide-react";
import { Withdrawal } from "../../AdminPages/PaymentManage/RequestPaymentManage"; // Adjust import path if needed

interface QRCodeDialogProps {
  showQRDialog: boolean;
  setShowQRDialog: (show: boolean) => void;
  selectedWithdrawal: Withdrawal | null;
  qrCodeUrl: string | null;
  qrError: string | null;
  confirmLoading: boolean;
  setQrCodeUrl: (url: string | null) => void;
  setQrError: (error: string | null) => void;
  handleConfirmApprove: () => void;
}

export default function QRCodeDialog({
  showQRDialog,
  setShowQRDialog,
  selectedWithdrawal,
  qrCodeUrl,
  qrError,
  confirmLoading,
  setQrCodeUrl,
  setQrError,
  handleConfirmApprove,
}: QRCodeDialogProps) {
  return (
    <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm Payment</DialogTitle>
        </DialogHeader>
        {selectedWithdrawal && (
          <div className="space-y-4">
            {qrError ? (
              <div className="text-center text-red-500">{qrError}</div>
            ) : qrCodeUrl ? (
              <div className="flex flex-col items-center gap-4">
                <img
                  src={qrCodeUrl}
                  alt="Payment QR Code"
                  className="w-64 h-64 object-contain"
                  onError={() =>
                    setQrError("Failed to load QR code. Please try again.")
                  }
                />
                <div className="text-center">
                  <p className="text-sm text-gray-500">Account Holder</p>
                  <p className="font-medium">
                    {selectedWithdrawal.accountHolder}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">Account Number</p>
                  <p className="font-medium">
                    {selectedWithdrawal.accountNumber}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">Amount</p>
                  <p className="font-medium">
                    {selectedWithdrawal.amount.toLocaleString("en-US")} VND
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto" />
                <p className="mt-2">Generating QR code...</p>
              </div>
            )}
          </div>
        )}
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setShowQRDialog(false);
              setQrCodeUrl(null);
              setQrError(null);
            }}
            disabled={confirmLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmApprove}
            disabled={!!qrError || !qrCodeUrl || confirmLoading}
          >
            {confirmLoading ? (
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
