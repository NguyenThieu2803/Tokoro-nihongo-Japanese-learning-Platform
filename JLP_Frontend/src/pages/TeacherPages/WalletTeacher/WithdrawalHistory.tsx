import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Badge } from "../../../components/ui/badge";
import {
  getAllTransactionsHistory,
  getAllTransactionsHistoryLearner,
} from "../../../apis/payment";
import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";

interface WITHDRAWAL_HISTORY {
  withdrawalRequestId: string;
  amount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface WithdrawalHistoryProps {
  onTotalWithdrawnUpdate: (amount: number) => void;
}

const ITEMS_PER_PAGE = 5;

const WithdrawalHistory = ({
  onTotalWithdrawnUpdate,
}: WithdrawalHistoryProps) => {
  const [withdrawals, setWithdrawals] = useState<WITHDRAWAL_HISTORY[]>([]);
  const [filteredWithdrawals, setFilteredWithdrawals] = useState<
    WITHDRAWAL_HISTORY[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [dateFilter, setDateFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  useEffect(() => {
    const fetchWithdrawalHistory = async () => {
      const datalocal = JSON.parse(localStorage.getItem("userInfo") || "{}");

      const roles = datalocal.roles;
      try {
        setLoading(true);
        let response;
        if (roles[0].name == "TEACHER") {
          response = await getAllTransactionsHistory();
        }
        if (roles[0].name == "LEARNER") {
          response = await getAllTransactionsHistoryLearner();
        }
        console.log("Raw API response:", response);

        let withdrawalData: WITHDRAWAL_HISTORY[] = [];
        if (response?.success && Array.isArray(response.result)) {
          withdrawalData = response.result;
        } else if (Array.isArray(response)) {
          withdrawalData = response;
        } else {
          throw new Error("Dữ liệu trả về không đúng định dạng");
        }

        // Sắp xếp theo createdAt giảm dần (mới nhất lên đầu)
        withdrawalData.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        setWithdrawals(withdrawalData);
        setFilteredWithdrawals(withdrawalData);

        const totalApproved = withdrawalData
          .filter((w) => w.status.toUpperCase() === "APPROVED")
          .reduce((sum, w) => sum + w.amount, 0);

        onTotalWithdrawnUpdate(totalApproved);
        setError(null);
      } catch (error: unknown) {
        if (error instanceof Error) {
          setError(error.message || "Không thể tải lịch sử rút tiền");
        } else {
          setError("Không thể tải lịch sử rút tiền");
        }
        setWithdrawals([]);
        setFilteredWithdrawals([]);
        onTotalWithdrawnUpdate(0);
      } finally {
        setLoading(false);
      }
    };

    fetchWithdrawalHistory();
  }, [onTotalWithdrawnUpdate]);

  useEffect(() => {
    let filtered = [...withdrawals];

    if (dateFilter) {
      filtered = filtered.filter((w) =>
        new Date(w.createdAt).toLocaleDateString("vi-VN").includes(dateFilter)
      );
    }

    if (statusFilter && statusFilter !== "ALL") {
      filtered = filtered.filter(
        (w) => w.status.toUpperCase() === statusFilter.toUpperCase()
      );
    }

    // Sắp xếp lại filteredWithdrawals theo createdAt giảm dần
    filtered.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    setFilteredWithdrawals(filtered);
    setCurrentPage(1);
  }, [dateFilter, statusFilter, withdrawals]);

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getDate().toString().padStart(2, "0")}/${(
      date.getMonth() + 1
    )
      .toString()
      .padStart(2, "0")}/${date.getFullYear()} ${date
      .getHours()
      .toString()
      .padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
  };

  const formatAmount = (amount: number) => {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case "APPROVED":
        return <Badge className="bg-green-500">Completed</Badge>;
      case "REJECTED":
        return <Badge className="bg-red-500">Rejected</Badge>;
      case "PENDING":
        return <Badge className="bg-yellow-500">Pending</Badge>;
      default:
        return <Badge className="bg-gray-500">Not determined</Badge>;
    }
  };

  const totalPages = Math.ceil(filteredWithdrawals.length / ITEMS_PER_PAGE);
  const paginatedWithdrawals = filteredWithdrawals.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (loading) {
    return <div>Loading data...</div>;
  }

  if (error) {
    return (
      <div className="text-red-500">
        {error}
        <button
          onClick={() => window.location.reload()}
          className="ml-2 text-blue-500 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 h-[100vh]">
      <h2 className="text-2xl font-bold">Withdrawal history</h2>

      {/* Bộ lọc */}
      <div className="flex space-x-4 mb-4">
        <div className="flex-1">
          <Input
            placeholder="Lọc theo ngày (dd/mm/yyyy)"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>
        <div className="w-48">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Lọc theo trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="APPROVED">Completed</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Withdrawal request date</TableHead>
              <TableHead>Date of withdrawal</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedWithdrawals.length > 0 ? (
              paginatedWithdrawals.map((withdrawal) => (
                <TableRow key={withdrawal.withdrawalRequestId}>
                  <TableCell>{formatDateTime(withdrawal.createdAt)}</TableCell>
                  <TableCell>{formatDateTime(withdrawal.updatedAt)}</TableCell>
                  <TableCell>{formatAmount(withdrawal.amount)} VND</TableCell>
                  <TableCell>{getStatusBadge(withdrawal.status)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No withdrawal history
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-between items-center">
          <div>
            Page {currentPage} / {totalPages}
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Before
            </Button>
            <Button
              variant="outline"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              After
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WithdrawalHistory;
