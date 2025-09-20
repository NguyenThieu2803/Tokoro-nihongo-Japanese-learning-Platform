import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../../components/ui/alert-dialog";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { useState } from "react";

// Định nghĩa interface cho Teacher dựa trên API response ...
interface Teacher {
  teacherId: string;
  user: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string | null;
    address: string | null;
    country: string | null;
  };
  cccd: string[];
  certificate: string[];
  status: string;
  submittedAt: string;
  reviewedAt: string | null;
}

interface DeleteTeacherDialogProps {
  teacher: Teacher | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm?: (reason: string) => void; // Modified to accept reason
}

export function DeleteTeacherDialog({
  teacher,
  open,
  onOpenChange,
  onConfirm,
}: DeleteTeacherDialogProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  if (!teacher) return null;

  const handleConfirm = async () => {
    if (!reason.trim()) {
      setError("Please provide a reason for change status account.");
      return;
    }
    if (onConfirm) {
      console.log("Teacher ID:", teacher.teacherId);
      // await lockLearner(teacher.teacherId);
      onConfirm(reason);
    }
    setReason("");
    setError("");
    onOpenChange(false);
  };

  const handleCancel = () => {
    setReason("");
    setError("");
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Change status account teacher?</AlertDialogTitle>
          <AlertDialogDescription>
            This action will change status account the teacher. {teacher.user.firstName}{" "}
            {teacher.user.lastName} and cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-2">
          <Label htmlFor="delete-reason">Reason for ??</Label>
          <Input
            id="delete-reason"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
            placeholder="Enter reason for deleting teacher"
            className={error ? "border-red-500" : ""}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-600 hover:bg-red-700"
            onClick={handleConfirm}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
