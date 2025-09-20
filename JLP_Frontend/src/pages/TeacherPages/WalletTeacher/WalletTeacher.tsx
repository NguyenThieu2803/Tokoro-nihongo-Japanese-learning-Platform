import { useEffect, useState } from "react";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";
import WithdrawalModal from "../../../pages/TeacherPages/WalletTeacher/WithdrawalModal";
import WithdrawalHistory from "../../../pages/TeacherPages/WalletTeacher/WithdrawalHistory";
import { BadgeCheck, Wallet } from "lucide-react";
import { getBalance, updateStatusRoom } from "../../../apis/payment";

const WalletTeacher = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const [totalWithdrawn, setTotalWithdrawn] = useState(0);

  // Fetch balance from API
  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const updateResponse = await updateStatusRoom();
        if (updateResponse.success) {
          const response = await getBalance();
          setBalance(response);
          console.log("Fetched balance:", response);
        } else {
          console.error(
            "Failed to update status room:",
            updateResponse.message
          );
        }
      } catch (error) {
        console.error("Error fetching balance:", error);
      }
    };
    fetchBalance();
  }, []);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const formatCurrency = (amount: number) => {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  interface WithdrawalData {
    amount: number;
  }

  const handleSubmitWithdrawal = (withdrawalData: WithdrawalData) => {
    console.log("Withdrawal request submitted:", withdrawalData);

    if (balance !== null && withdrawalData.amount <= balance) {
      setBalance(balance - withdrawalData.amount);
    }

    setIsModalOpen(false);
  };

  // Callback để cập nhật totalWithdrawn từ WithdrawalHistory
  const handleTotalWithdrawnUpdate = (amount: number) => {
    setTotalWithdrawn(amount);
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 mb-3">
        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between py-2 px-2 sm:px-3">
            <CardTitle className="text-sm font-medium">
              Current balance
            </CardTitle>
            <Wallet className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent className="pt-0 pb-2 sm:pb-3 px-2 sm:px-3">
            <div className="text-lg sm:text-xl md:text-2xl font-bold">
              {formatCurrency(balance ?? 0)} VND
            </div>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between py-2 px-2 sm:px-3">
            <CardTitle className="text-sm font-medium">
              Total amount withdrawn
            </CardTitle>
            <BadgeCheck className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent className="pt-0 pb-2 sm:pb-3 px-2 sm:px-3">
            <div className="text-lg sm:text-xl md:text-2xl font-bold">
              {formatCurrency(totalWithdrawn)} VND
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center mb-3">
        <Button
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-md"
          onClick={handleOpenModal}
        >
          Withdraw money
        </Button>
      </div>

      <div className="flex-1 overflow-auto">
        <WithdrawalHistory onTotalWithdrawnUpdate={handleTotalWithdrawnUpdate} />
      </div>

      <WithdrawalModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmitWithdrawal}
        maxAmount={balance ?? 0}
      />
    </div>
  );
};

export default WalletTeacher;
