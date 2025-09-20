import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../../components/ui/select";
import { Textarea } from "../../../components/ui/textarea";
import { Input } from "../../../components/ui/input"; // Giả sử bạn có component Input
import { useState } from "react";
import { Loader2 } from "lucide-react";

interface ChangeCommissionDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  role: string;
  setRole: (role: string) => void;
  commissionPercentage: string;
  setCommissionPercentage: (percentage: string) => void;
  description: string;
  setDescription: (description: string) => void;
  onConfirm: () => Promise<void>;
}

export default function ChangeCommissionDialog({
  isOpen,
  setIsOpen,
  role,
  setRole,
  commissionPercentage,
  setCommissionPercentage,
  description,
  setDescription,
  onConfirm,
}: ChangeCommissionDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    const percentageValue = Number(commissionPercentage);

    // Validation
    if (isNaN(percentageValue)) {
      setError("Please enter a valid number.");
      return;
    }
    if (percentageValue > 100) {
      setError("Percentage cannot exceed 100.");
      return;
    }
    if (percentageValue < 0) {
      setError("Percentage cannot be negative.");
      return;
    }

    setError(null);
    setLoading(true);
    await onConfirm();
    setLoading(false);
  };

  const handleCancel = () => {
    setIsOpen(false);
    setRole("");
    setCommissionPercentage("");
    setDescription("");
    setError(null);
  };

  const handlePercentageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*\.?\d*$/.test(value)) {
      setCommissionPercentage(value);
      setError(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change Commission Percentage</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Select Role */}
          <div>
            <label
              htmlFor="role"
              className="block text-sm font-medium text-gray-700"
            >
              Select Role
            </label>
            <Select value={role} onValueChange={(value) => setRole(value)}>
              <SelectTrigger id="role">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TEACHER">Teacher</SelectItem>
                <SelectItem value="LEARNER">Learner</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Commission Percentage */}
          <div>
            <label
              htmlFor="commission"
              className="block text-sm font-medium text-gray-700"
            >
              Commission Percentage
            </label>
            <Input
              id="commission"
              type="text" // Dùng text để kiểm soát input tốt hơn
              placeholder="Enter percentage (e.g., 20)"
              value={commissionPercentage}
              onChange={handlePercentageChange}
              className="mt-1"
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700"
            >
              Description
            </label>
            <Textarea
              id="description"
              placeholder="Enter description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
