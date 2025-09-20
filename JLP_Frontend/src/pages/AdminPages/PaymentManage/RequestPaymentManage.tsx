"use client";

import { useState, useEffect } from "react";
import { Button } from "../../../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Calendar } from "../../../components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import { format } from "date-fns";
import {
  CalendarIcon,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
  Search,
  Wallet,
  Percent,
  User,
  Clock,
  BanknoteIcon,
  Copy,
} from "lucide-react";
import * as X from "xlsx";
import {
  getAllWithdrawalRequests,
  generatePaymentQR,
  approveWithdrawalRequest,
  rejectWithdrawalRequest,
  getAllPercentageCommission,
  updatePercentageCommission,
} from "../../../apis/payment";
import { showErrorToast, showSuccessToast } from "../../../utils/toast";

// Import Dialog Components
import ChangeCommissionDialog from "./ChangeCommissionDialog";
import DetailsDialog from "./DetailsDialog";
import QRCodeDialog from "./QRCodeDialog";
import RejectDialog from "./RejectDialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/badge";
import { Input } from "../../../components/ui/input";
import { Skeleton } from "../../../components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../components/ui/tooltip";

type WithdrawalStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Withdrawal {
  withdrawalRequestId: string;
  userId: string;
  nameUser: string;
  accountHolder: string;
  accountNumber: string;
  amount: number;
  createdAt: string;
  bankCode: string;
  status: WithdrawalStatus;
  description?: string;
  role: string;
}

export default function WithdrawalsPage() {
  const [date, setDate] = useState<Date>();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showDetails, setShowDetails] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] =
    useState<Withdrawal | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [filteredWithdrawals, setFilteredWithdrawals] = useState<Withdrawal[]>(
    []
  );
  const [rejectLoading, setRejectLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingQR, setLoadingQR] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(7);
  const [totalPages, setTotalPages] = useState(1);
  const [role, setRole] = useState("");
  const [commissionPercentage, setCommissionPercentage] = useState("");
  const [description, setDescription] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [teacherPercentage, setTeacherPercentage] = useState<number | null>(
    null
  );
  const [learnerPercentage, setLearnerPercentage] = useState<number | null>(
    null
  );
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch withdrawals
  useEffect(() => {
    const fetchWithdrawals = async () => {
      try {
        setLoading(true);
        const data = await getAllWithdrawalRequests();
        const sortedData = data.result.sort(
          (a: Withdrawal, b: Withdrawal) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setWithdrawals(sortedData);
        setFilteredWithdrawals(sortedData);
        setTotalPages(Math.ceil(sortedData.length / itemsPerPage));
      } catch (error) {
        console.error("Error fetching withdrawals:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWithdrawals();
  }, [itemsPerPage]);

  // Filter withdrawals
  useEffect(() => {
    let filtered = [...withdrawals];

    if (statusFilter !== "all") {
      filtered = filtered.filter((w) => w.status === statusFilter);
    }

    if (date) {
      filtered = filtered.filter((w) => {
        const withdrawalDate = new Date(w.createdAt);
        return (
          withdrawalDate.getDate() === date.getDate() &&
          withdrawalDate.getMonth() === date.getMonth() &&
          withdrawalDate.getFullYear() === date.getFullYear()
        );
      });
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (w) =>
          w.nameUser.toLowerCase().includes(term) ||
          w.withdrawalRequestId.toLowerCase().includes(term) ||
          w.accountHolder.toLowerCase().includes(term) ||
          w.accountNumber.toLowerCase().includes(term) ||
          (w.description && w.description.toLowerCase().includes(term))
      );
    }

    filtered.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setFilteredWithdrawals(filtered);
    setTotalPages(Math.ceil(filtered.length / itemsPerPage));
    setCurrentPage(1);
  }, [statusFilter, date, withdrawals, itemsPerPage, searchTerm]);

  const paginatedWithdrawals = filteredWithdrawals.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Fetch initial commission percentages
  useEffect(() => {
    handleCommissionUpdate();
  }, []);

  const handleCommissionUpdate = async () => {
    try {
      const data = await getAllPercentageCommission();
      const result = data.result;
      const teacherData = result.find(
        (item: { role: string }) => item.role === "TEACHER"
      );
      const learnerData = result.find(
        (item: { role: string }) => item.role === "LEARNER"
      );
      setTeacherPercentage(teacherData ? teacherData.percentage : null);
      setLearnerPercentage(learnerData ? learnerData.percentage : null);
    } catch (error) {
      console.error("Error fetching commission percentages:", error);
    }
  };

  const handleConfirmCommissionUpdate = async () => {
    if (!role || !commissionPercentage || isNaN(Number(commissionPercentage))) {
      showErrorToast("Please provide a valid role and percentage.");
      return;
    }

    const data: { role: string; percentage: number; description: string } = {
      role,
      percentage: Number(commissionPercentage),
      description: description || "",
    };

    try {
      setLoading(true);
      const response = await updatePercentageCommission(data);
      showSuccessToast(
        response.message || "Commission percentage updated successfully!"
      );
      setIsOpen(false);
      setRole("");
      setCommissionPercentage("");
      setDescription("");
      await handleCommissionUpdate(); // Refresh percentages
    } catch (error) {
      console.error("Error updating commission percentage:", error);
      showErrorToast(
        "Failed to update commission percentage. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleShowDetails = (withdrawal: Withdrawal) => {
    setSelectedWithdrawal(withdrawal);
    setShowDetails(true);
  };

  const handleApprove = async (withdrawal: Withdrawal) => {
    try {
      setLoadingQR(true);
      setQrError(null);
      setSelectedWithdrawal(withdrawal);
      const qrUrl = await generatePaymentQR(
        withdrawal.bankCode,
        withdrawal.accountNumber,
        withdrawal.amount
      );
      setQrCodeUrl(qrUrl);
      setShowQRDialog(true);
    } catch (error) {
      console.error("Error generating QR code:", error);
      setQrError("Failed to generate QR code. Please try again later.");
    } finally {
      setLoadingQR(false);
    }
  };

  const handleConfirmApprove = async () => {
    if (selectedWithdrawal) {
      try {
        setConfirmLoading(true);
        await approveWithdrawalRequest(
          selectedWithdrawal.withdrawalRequestId,
          selectedWithdrawal.userId
        );

        const updatedWithdrawals = withdrawals
          .map((w) =>
            w.withdrawalRequestId === selectedWithdrawal.withdrawalRequestId
              ? { ...w, status: "APPROVED" as WithdrawalStatus }
              : w
          )
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );

        setWithdrawals(updatedWithdrawals);
        setShowQRDialog(false);
        setQrCodeUrl(null);
        setQrError(null);
        showSuccessToast("Withdrawal request approved successfully!");
      } catch (error) {
        console.error("Error confirming approval:", error);
        setQrError("Failed to confirm request. Please try again.");
      } finally {
        setConfirmLoading(false);
      }
    }
  };

  const handleReject = (withdrawal: Withdrawal) => {
    setSelectedWithdrawal(withdrawal);
    setShowRejectDialog(true);
  };

  const handleConfirmReject = async () => {
    if (selectedWithdrawal && rejectReason) {
      try {
        setRejectLoading(true);
        await rejectWithdrawalRequest(
          selectedWithdrawal.withdrawalRequestId,
          selectedWithdrawal.userId
        );
        showSuccessToast("Withdrawal request rejected successfully!");

        const updatedWithdrawals = withdrawals
          .map((w) =>
            w.withdrawalRequestId === selectedWithdrawal.withdrawalRequestId
              ? { ...w, status: "REJECTED" as WithdrawalStatus }
              : w
          )
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );

        setWithdrawals(updatedWithdrawals);
        setShowRejectDialog(false);
        setRejectReason("");
      } catch (error) {
        console.error("Error rejecting withdrawal:", error);
        showErrorToast(
          "Failed to reject withdrawal request. Please try again."
        );
      } finally {
        setRejectLoading(false);
      }
    }
  };

  const handleResetFilters = () => {
    setStatusFilter("all");
    setDate(undefined);
    setSearchTerm("");
  };

  const getUserTypeBadgeClass = (role: string) => {
    switch (role) {
      case "TEACHER":
        return "bg-blue-50 text-blue-600 border-blue-200";
      case "LEARNER":
        return "bg-purple-50 text-purple-600 border-purple-200";
      default:
        return "bg-amber-50 text-amber-600 border-amber-200";
    }
  };

  const getUserTypeIcon = (role: string) => {
    switch (role) {
      case "TEACHER":
        return <User className="h-3 w-3" />;
      case "LEARNER":
        return <User className="h-3 w-3" />;
      default:
        return <User className="h-3 w-3" />;
    }
  };

  const getUserTypeText = (role: string) => {
    switch (role) {
      case "TEACHER":
        return "Teacher";
      case "LEARNER":
        return "Learner";
      default:
        return "Other";
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status as WithdrawalStatus) {
      case "PENDING":
        return "bg-amber-50 text-amber-600 border-amber-200";
      case "APPROVED":
        return "bg-green-50 text-green-600 border-green-200";
      case "REJECTED":
        return "bg-red-50 text-red-600 border-red-200";
    }
  };

  const getStatusIcon = (status: WithdrawalStatus) => {
    switch (status) {
      case "PENDING":
        return <Clock className="h-3 w-3" />;
      case "APPROVED":
        return <CheckCircle className="h-3 w-3" />;
      case "REJECTED":
        return <XCircle className="h-3 w-3" />;
    }
  };

  const getStatusText = (status: WithdrawalStatus): WithdrawalStatus => {
    return status;
  };

  const exportToExcel = () => {
    const exportData = filteredWithdrawals.map((withdrawal) => ({
      ID: withdrawal.withdrawalRequestId,
      "User Name": withdrawal.nameUser,
      "Account Holder": withdrawal.accountHolder,
      "Account Number": withdrawal.accountNumber,
      Amount: withdrawal.amount.toLocaleString("en-US"),
      "Created Date": format(
        new Date(withdrawal.createdAt),
        "dd/MM/yyyy HH:mm"
      ),
      Status: getStatusText(withdrawal.status),
      "Withdrawal Description": withdrawal.description || "-",
    }));

    const worksheet = X.utils.json_to_sheet(exportData);
    const workbook = X.utils.book_new();
    X.utils.book_append_sheet(workbook, worksheet, "Withdrawals");

    const wscols = [
      { wch: 20 },
      { wch: 25 },
      { wch: 25 },
      { wch: 20 },
      { wch: 15 },
      { wch: 25 },
      { wch: 20 },
      { wch: 30 },
    ];
    worksheet["!cols"] = wscols;

    X.writeFile(workbook, `withdrawals_${Date.now()}.xlsx`);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getStatusCount = (status: WithdrawalStatus) => {
    return withdrawals.filter((w) => w.status === status).length;
  };

  const getTotalAmount = () => {
    return withdrawals
      .filter((w) => w.status === "APPROVED")
      .reduce((sum, withdrawal) => sum + withdrawal.amount, 0)
      .toLocaleString("en-US");
  };

  if (loading && !withdrawals.length) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
          <p className="text-lg font-medium text-gray-600">
            Loading withdrawal requests...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <Card className="mb-3 border-0 h-14 shadow-sm">
        <CardHeader className="pb-3 h-5 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Wallet className="h-6 w-6 text-blue-600" />
            </div>
            <CardTitle className=" font-bold text-gray-800">
              WITHDRAWAL REQUEST MANAGEMENT
            </CardTitle>
          </div>
          <Badge
            variant="outline"
            className="px-3 py-1 bg-blue-50 text-blue-600 border-blue-200"
          >
            {filteredWithdrawals.length} Requests
          </Badge>
        </CardHeader>
      </Card>

      <div className="flex justify-between gap-8 mb-3">
        <Card className="border w-50 h-20 border-gray-100 shadow-sm">
          <CardContent className="p-4 h-8  flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Requests</p>
              <p className="text-2xl font-bold text-gray-800">
                {withdrawals.length}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <Wallet className="h-5 w-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border w-50 h-20 border-gray-100 shadow-sm">
          <CardContent className="p-4 h-8 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Pending</p>
              <p className="text-2xl font-bold text-amber-600">
                {getStatusCount("PENDING")}
              </p>
            </div>
            <div className="bg-amber-100 p-3 rounded-full">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border w-50 h-20 border-gray-100 shadow-sm">
          <CardContent className="p-4 h-8 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Approved</p>
              <p className="text-2xl font-bold text-green-600">
                {getStatusCount("APPROVED")}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border  w-100 h-20 border-gray-100 shadow-sm">
          <CardContent className="p-4 h-8 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Approved</p>
              <p className="text-2xl font-bold text-blue-600">
                {getTotalAmount()} VND
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <BanknoteIcon className="h-5 w-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <Card className="w-full md:w-auto border border-gray-100 shadow-sm">
          <CardContent className="p-4 flex flex-col md:flex-row gap-3">
            <div className="flex items-center gap-2">
              <Percent className="h-5 w-5 text-blue-600" />
              <div className="text-sm">
                <span className="font-medium">Commission Rates:</span>
                <span className="ml-2 bg-blue-50 text-blue-600 px-2 py-0.5 rounded">
                  Teacher:{" "}
                  {teacherPercentage !== null ? `${teacherPercentage}%` : "N/A"}
                </span>
                <span className="ml-2 bg-purple-50 text-purple-600 px-2 py-0.5 rounded">
                  Learner:{" "}
                  {learnerPercentage !== null ? `${learnerPercentage}%` : "N/A"}
                </span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
              onClick={() => setIsOpen(true)}
            >
              <Percent className="h-4 w-4 mr-2" />
              Change Percentage
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6 border border-gray-100 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, ID, account..."
                  className="pl-9 w-full bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px] bg-gray-50 border-gray-200">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-gray-500" />
                    <span>
                      Status:{" "}
                      {statusFilter === "all"
                        ? "All"
                        : getStatusText(statusFilter as WithdrawalStatus)}
                    </span>
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full sm:w-[200px] justify-start text-left font-normal bg-gray-50 border-gray-200"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-gray-500" />
                    {date ? (
                      format(date, "dd/MM/yyyy")
                    ) : (
                      <span>Select Date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                    className="rounded-md border shadow-sm"
                    classNames={{
                      months:
                        "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                      month: "space-y-4",
                      caption: "flex justify-center pt-1 relative items-center",
                      caption_label: "text-sm font-medium",
                      nav: "space-x-1 flex items-center",
                      nav_button:
                        "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
                      nav_button_previous: "absolute left-1",
                      nav_button_next: "absolute right-1",
                      table: "w-full border-collapse space-y-1",
                      head_row: "flex",
                      head_cell:
                        "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
                      row: "flex w-full mt-2",
                      cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                      day: "h-9 w-9 p-0 font-normal aria-selected:opacity-100",
                      day_selected:
                        "bg-blue-500 text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white",
                      day_today: "bg-gray-100 text-gray-900",
                      day_outside: "text-muted-foreground opacity-50",
                      day_disabled: "text-muted-foreground opacity-50",
                      day_range_middle:
                        "aria-selected:bg-accent aria-selected:text-accent-foreground",
                      day_hidden: "invisible",
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={handleResetFilters}
                className="bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>

              <Button
                variant="outline"
                className="bg-green-50 text-green-600 border-green-200 hover:bg-green-100 hover:text-green-700"
                onClick={exportToExcel}
                disabled={filteredWithdrawals.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
            </div>
          </div>

          {(date || statusFilter !== "all" || searchTerm) && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {date && (
                <Badge
                  variant="outline"
                  className="bg-blue-50 text-blue-600 border-blue-200 flex items-center gap-1 px-3 py-1"
                >
                  <CalendarIcon className="h-3 w-3" />
                  Date: {format(date, "dd/MM/yyyy")}
                  <button
                    className="ml-2 text-blue-500 hover:text-blue-700"
                    onClick={() => {
                      setDate(undefined);
                    }}
                  >
                    ×
                  </button>
                </Badge>
              )}

              {statusFilter !== "all" && (
                <Badge
                  variant="outline"
                  className={`flex items-center gap-1 px-3 py-1 ${getStatusBadgeClass(
                    statusFilter
                  )}`}
                >
                  {getStatusIcon(statusFilter as WithdrawalStatus)}
                  Status: {getStatusText(statusFilter as WithdrawalStatus)}
                  <button
                    className="ml-2 text-blue-500 hover:text-blue-700"
                    onClick={() => {
                      setStatusFilter("all");
                    }}
                  >
                    ×
                  </button>
                </Badge>
              )}

              {searchTerm && (
                <Badge
                  variant="outline"
                  className="bg-blue-50 text-blue-600 border-blue-200 flex items-center gap-1 px-3 py-1"
                >
                  <Search className="h-3 w-3" />
                  Search: {searchTerm}
                  <button
                    className="ml-2 text-blue-500 hover:text-blue-700"
                    onClick={() => {
                      setSearchTerm("");
                    }}
                  >
                    ×
                  </button>
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow className="hover:bg-gray-50/80">
                <TableHead className="text-gray-700 font-semibold">
                  ID
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Name
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Type
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Amount
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Created Date
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Status
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Description
                </TableHead>
                <TableHead className="text-center text-gray-700 font-semibold">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array(5)
                  .fill(0)
                  .map((_, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Skeleton className="h-6 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-20" />
                      </TableCell>
                    </TableRow>
                  ))
              ) : paginatedWithdrawals.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Wallet className="h-10 w-10 text-gray-300" />
                      <p className="text-gray-500 font-medium">
                        No withdrawal requests found
                      </p>
                      <p className="text-gray-400 text-sm">
                        Try adjusting your search or filters
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedWithdrawals.map((withdrawal) => (
                  <TableRow
                    key={withdrawal.withdrawalRequestId}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                          {withdrawal.withdrawalRequestId.slice(0, 8)}
                        </span>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 rounded-full hover:bg-blue-100"
                                onClick={() =>
                                  copyToClipboard(
                                    withdrawal.withdrawalRequestId
                                  )
                                }
                              >
                                <Copy className="h-3.5 w-3.5 text-gray-500" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Copy ID</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {withdrawal.nameUser}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`flex items-center gap-1 ${getUserTypeBadgeClass(
                          withdrawal.role
                        )}`}
                      >
                        {getUserTypeIcon(withdrawal.role)}
                        {getUserTypeText(withdrawal.role)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="bg-green-50 text-green-600 border-green-200 font-medium"
                      >
                        {withdrawal.amount.toLocaleString("en-US")} VND
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {format(new Date(withdrawal.createdAt), "dd/MM/yyyy")}
                      <span className="text-gray-400 ml-2 text-xs">
                        {format(new Date(withdrawal.createdAt), "HH:mm")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`flex items-center gap-1 ${getStatusBadgeClass(
                          withdrawal.status
                        )}`}
                      >
                        {getStatusIcon(withdrawal.status)}
                        {getStatusText(withdrawal.status)}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className="max-w-[150px] truncate"
                      title={withdrawal.description || "-"}
                    >
                      <span className="text-gray-600">
                        {withdrawal.description || "-"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full hover:bg-blue-100"
                                onClick={() => handleShowDetails(withdrawal)}
                              >
                                <Eye className="w-4 h-4 text-blue-600" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>View Details</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>

                        {withdrawal.status === "PENDING" && (
                          <>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-full hover:bg-green-100"
                                    onClick={() => handleApprove(withdrawal)}
                                    disabled={loadingQR}
                                  >
                                    {loadingQR &&
                                    selectedWithdrawal?.withdrawalRequestId ===
                                      withdrawal.withdrawalRequestId ? (
                                      <Loader2 className="w-4 h-4 animate-spin text-green-600" />
                                    ) : (
                                      <CheckCircle className="w-4 h-4 text-green-600" />
                                    )}
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Approve Request</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-full hover:bg-red-100"
                                    onClick={() => handleReject(withdrawal)}
                                  >
                                    <XCircle className="w-4 h-4 text-red-600" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Reject Request</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <div className="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4">
        <div className="text-sm bg-gray-50 px-3 py-1.5 rounded-lg text-gray-600">
          Showing{" "}
          <span className="font-medium text-gray-800">
            {filteredWithdrawals.length > 0
              ? (currentPage - 1) * itemsPerPage + 1
              : 0}
          </span>{" "}
          to{" "}
          <span className="font-medium text-gray-800">
            {Math.min(currentPage * itemsPerPage, filteredWithdrawals.length)}
          </span>{" "}
          of{" "}
          <span className="font-medium text-gray-800">
            {filteredWithdrawals.length}
          </span>{" "}
          requests
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-gray-200 hover:bg-blue-50 hover:text-blue-600"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>

          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const pageNumber = i + 1;
            return (
              <Button
                key={pageNumber}
                variant={pageNumber === currentPage ? "default" : "outline"}
                size="sm"
                className={`${
                  pageNumber === currentPage
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "border-gray-200"
                }`}
                onClick={() => setCurrentPage(pageNumber)}
              >
                {pageNumber}
              </Button>
            );
          })}

          {totalPages > 5 && (
            <span className="px-2 text-gray-500 self-center">...</span>
          )}

          {totalPages > 5 && (
            <Button
              variant={totalPages === currentPage ? "default" : "outline"}
              size="sm"
              className={`${
                totalPages === currentPage
                  ? "bg-blue-500 text-white hover:bg-blue-600"
                  : "border-gray-200"
              }`}
              onClick={() => setCurrentPage(totalPages)}
            >
              {totalPages}
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            className="border-gray-200 hover:bg-blue-50 hover:text-blue-600"
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>

      {/* Dialog Components */}
      <ChangeCommissionDialog
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        role={role}
        setRole={setRole}
        commissionPercentage={commissionPercentage}
        setCommissionPercentage={setCommissionPercentage}
        description={description}
        setDescription={setDescription}
        onConfirm={handleConfirmCommissionUpdate}
      />

      <DetailsDialog
        showDetails={showDetails}
        setShowDetails={setShowDetails}
        selectedWithdrawal={selectedWithdrawal}
        getUserTypeBadgeClass={getUserTypeBadgeClass}
        getUserTypeText={getUserTypeText}
        getStatusBadgeClass={getStatusBadgeClass}
        getStatusText={getStatusText}
      />

      <QRCodeDialog
        showQRDialog={showQRDialog}
        setShowQRDialog={setShowQRDialog}
        selectedWithdrawal={selectedWithdrawal}
        qrCodeUrl={qrCodeUrl}
        qrError={qrError}
        confirmLoading={confirmLoading}
        setQrCodeUrl={setQrCodeUrl}
        setQrError={setQrError}
        handleConfirmApprove={handleConfirmApprove}
      />

      <RejectDialog
        showRejectDialog={showRejectDialog}
        setShowRejectDialog={setShowRejectDialog}
        rejectReason={rejectReason}
        setRejectReason={setRejectReason}
        rejectLoading={rejectLoading}
        handleConfirmReject={handleConfirmReject}
      />
    </div>
  );
}
