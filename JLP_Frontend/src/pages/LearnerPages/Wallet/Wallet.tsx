/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from "react";
import { Wallet, ArrowUpCircle, History, LogOut, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getBalance } from "../../../apis/payment"; // Giả sử API này đã được định nghĩa
import WithdrawalModal from "../../TeacherPages/WalletTeacher/WithdrawalModal";
import WithdrawalHistory from "../../LearnerPages/Wallet/WithdrawalHistory"; // Giả sử bạn đã tạo component này

function WalletLearner() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [_, setTotalWithdrawn] = useState(0);
  const [balance, setBalance] = useState<number | null>(null); // Khai báo balance trong WalletLearner
  const navigate = useNavigate();

  const handleTotalWithdrawnUpdate = (amount: number) => {
    setTotalWithdrawn(amount);
  };
  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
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

  // Fetch balance từ API
  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const response = await getBalance();
        setBalance(response);
        console.log("Fetched balance:", response);
      } catch (error) {
        console.error("Error fetching balance:", error);
      }
    };
    fetchBalance();
  }, []);

  // Hàm xử lý khi nhấn Back
  const handleBack = () => {
    navigate(-1); // Quay lại trang trước đó trong lịch sử điều hướng
  };

  const formatCurrency = (amount: number) => {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-7 h-7 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">My Wallet</h1>
            </div>
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Back</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Balance Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-100">
          <div className="text-gray-600 mb-2 font-medium">Balance</div>
          <div className="text-4xl font-bold text-gray-900 mb-6">
            {balance !== null ? (
              `${formatCurrency(balance)} ₫`
            ) : (
              <div className="h-10 w-48 bg-gray-200 animate-pulse rounded"></div>
            )}
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => handleOpenModal()}
              className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 font-medium shadow-sm"
            >
              <ArrowUpCircle className="w-5 h-5" />
              Request Refund
            </button>
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <History className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold">Transaction History</h2>
            </div>
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Find transaction..."
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
              />
            </div>
          </div>
          <WithdrawalHistory
            onTotalWithdrawnUpdate={handleTotalWithdrawnUpdate}
          />{" "}
          {/* Component hiển thị lịch sử giao dịch */}
        </div>
      </div>
      <WithdrawalModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmitWithdrawal}
        maxAmount={balance ?? 0}
      />
    </div>
  );
}

export default WalletLearner;
