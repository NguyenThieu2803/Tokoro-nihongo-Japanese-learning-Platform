import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Withdrawal } from "../../AdminPages/PaymentManage/RequestPaymentManage"; // Adjust import path if needed

interface DetailsDialogProps {
  showDetails: boolean;
  setShowDetails: (show: boolean) => void;
  selectedWithdrawal: Withdrawal | null;
  getUserTypeBadgeClass: (role: string) => string;
  getUserTypeText: (role: string) => string;
  getStatusBadgeClass: (status: string) => string;
  getStatusText: (
    status: "PENDING" | "APPROVED" | "REJECTED"
  ) => "PENDING" | "APPROVED" | "REJECTED";
}

export default function DetailsDialog({
  showDetails,
  setShowDetails,
  selectedWithdrawal,
  getUserTypeBadgeClass,
  getUserTypeText,
  getStatusBadgeClass,
  getStatusText,
}: DetailsDialogProps) {
  return (
    <Dialog open={showDetails} onOpenChange={setShowDetails}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Withdrawal Request Details</DialogTitle>
        </DialogHeader>
        {selectedWithdrawal && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">ID</p>
                <p className="font-medium">
                  {selectedWithdrawal.withdrawalRequestId}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">User Name</p>
                <p className="font-medium">{selectedWithdrawal.nameUser}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Account Holder</p>
                <p className="font-medium">
                  {selectedWithdrawal.accountHolder}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Account Number</p>
                <p className="font-medium">
                  {selectedWithdrawal.accountNumber}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Type</p>
                <span
                  className={`px-3 py-1 text-sm rounded-full ${getUserTypeBadgeClass(
                    selectedWithdrawal.role
                  )}`}
                >
                  {getUserTypeText(selectedWithdrawal.role)}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Amount</p>
                <p className="font-medium">
                  {selectedWithdrawal.amount.toLocaleString("en-US")} VND
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Created Date</p>
                <p className="font-medium">
                  {new Date(selectedWithdrawal.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <span
                  className={`px-3 py-1 text-sm rounded-full ${getStatusBadgeClass(
                    selectedWithdrawal.status
                  )}`}
                >
                  {getStatusText(selectedWithdrawal.status)}
                </span>
              </div>
              {selectedWithdrawal.description && (
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Reason</p>
                  <p className="font-medium">
                    {selectedWithdrawal.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
