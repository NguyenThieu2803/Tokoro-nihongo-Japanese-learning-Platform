// components/WithdrawalModal.tsx
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";
import { Input } from "../../../components/ui/input";
import { Textarea } from "../../../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { requestWithdrawal } from "../../../apis/payment";
import { WithdrawalFormData } from "../../../pages/TeacherPages/WalletTeacher/withdrawal";
import { showErrorToast, showSuccessToast } from "../../../utils/toast";

const BANKS = [
  { code: "970436", name: "Vietcombank" },
  { code: "970407", name: "Techcombank" },
  { code: "970415", name: "VietinBank" },
  { code: "970418", name: "BIDV" },
  { code: "970422", name: "MB Bank" },
  { code: "970416", name: "ACB" },
  { code: "970423", name: "TPBank" },
  { code: "970432", name: "VPBank" },
  { code: "970403", name: "Sacombank" },
  { code: "970441", name: "VIB" },
];

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  maxAmount: number;
  onSubmit: (withdrawalData: { amount: number }) => void;
}

const WithdrawalModal = ({
  isOpen,
  onClose,
  maxAmount,
}: WithdrawalModalProps) => {
  const [formData, setFormData] = useState<WithdrawalFormData>({
    accountName: "",
    accountNumber: "",
    bankCode: "",
    amount: 0,
    description: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "amount" ? Number(value) : value,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSelectBank = (value: string) => {
    setFormData((prev) => ({ ...prev, bankCode: value }));
    if (errors.bankCode) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.bankCode;
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.accountName.trim()) {
      newErrors.accountName = "Please enter account holder name";
    }

    if (!formData.accountNumber.trim()) {
      newErrors.accountNumber = "Please enter account number";
    } else if (!/^\d+$/.test(formData.accountNumber)) {
      newErrors.accountNumber = "Account number must be numeric";
    }

    if (!formData.bankCode) {
      newErrors.bankCode = "Please select bank";
    }

    if (!formData.amount) {
      newErrors.amount = "Please enter the amount to withdraw";
    } else if (formData.amount <= 0) {
      newErrors.amount = "Amount must be greater than 0";
    } else if (formData.amount > maxAmount) {
      newErrors.amount = "Amount exceeds current balance";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const requestData = {
        accountHolder: formData.accountName,
        accountNumber: formData.accountNumber,
        amount: formData.amount,
        bankCode: formData.bankCode,
        description: formData.description,
      };

      const response = await requestWithdrawal(requestData);

      if (!response.success) {
        showErrorToast(response.message || "Withdrawal request failed.");
        return;
      }
      showSuccessToast("Withdrawal request sent successfully.");

      // Reset form và đóng modal
      setFormData({
        accountName: "",
        accountNumber: "",
        bankCode: "",
        amount: 0,
        description: "",
      });
      onClose();
    } catch {
      showErrorToast(
        "An error occurred while submitting your withdrawal request. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const formatMaxAmount = (amount: number) => {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Request a withdrawal
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="accountName">Account holder name</Label>
            <Input
              id="accountName"
              name="accountName"
              value={formData.accountName}
              onChange={handleChange}
              placeholder="Enter account holder name"
              disabled={isLoading}
            />
            {errors.accountName && (
              <p className="text-sm text-red-500">{errors.accountName}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="accountNumber">Account number</Label>
            <Input
              id="accountNumber"
              name="accountNumber"
              value={formData.accountNumber}
              onChange={handleChange}
              placeholder="Enter account number"
              disabled={isLoading}
            />
            {errors.accountNumber && (
              <p className="text-sm text-red-500">{errors.accountNumber}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="bankCode">Bank</Label>
            <Select
              onValueChange={handleSelectBank}
              value={formData.bankCode}
              disabled={isLoading}
            >
              <SelectTrigger id="bankCode">
                <SelectValue placeholder="Choose bank" />
              </SelectTrigger>
              <SelectContent>
                {BANKS.map((bank) => (
                  <SelectItem key={bank.code} value={bank.code}>
                    {bank.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.bankCode && (
              <p className="text-sm text-red-500">{errors.bankCode}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">
              Amount to withdraw (Max: {formatMaxAmount(maxAmount)} VND)
            </Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              value={formData.amount || ""}
              onChange={handleChange}
              placeholder="Enter the amount to withdraw"
              max={maxAmount}
              disabled={isLoading}
            />
            {errors.amount && (
              <p className="text-sm text-red-500">{errors.amount}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Describe</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter description"
              rows={3}
              disabled={isLoading}
            />
          </div>

          <DialogFooter className="flex space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Sending..." : "Send request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default WithdrawalModal;
