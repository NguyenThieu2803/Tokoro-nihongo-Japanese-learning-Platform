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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { format } from "date-fns";
import {
  CalendarIcon,
  Download,
  Copy,
  CreditCard,
  Filter,
  RefreshCw,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  DollarSign,
  User,
  BookOpen,
  Hash,
  Info,
} from "lucide-react";
import { getAllTransactions } from "../../../apis/payment";
import * as XLSX from "xlsx";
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

interface PaymentManage {
  transactionId: string;
  amount: number;
  userId: string;
  courseId: string;
  description: string;
  orderCode: string;
  createdAt: string;
  updatedAt: string;
  status: "PENDING" | "SUCCESS" | "CANCELLED";
}

function PaymentManage() {
  const [date, setDate] = useState<Date>();
  const [showDetails, setShowDetails] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<PaymentManage | null>(null);
  const [transactions, setTransactions] = useState<PaymentManage[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<
    PaymentManage[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 7;

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        const data = await getAllTransactions();
        const sortedTransactions = (data.result || []).sort(
          (a: PaymentManage, b: PaymentManage) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setTransactions(sortedTransactions);
        setFilteredTransactions(sortedTransactions);
      } catch (error) {
        console.error("Error fetching transactions:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  const applyFilters = () => {
    let filtered = [...transactions];

    if (statusFilter !== "all") {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }

    if (date) {
      filtered = filtered.filter(
        (t) => new Date(t.createdAt).toDateString() === date.toDateString()
      );
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (transaction) =>
          transaction.userId.toLowerCase().includes(term) ||
          transaction.courseId.toLowerCase().includes(term) ||
          transaction.description.toLowerCase().includes(term) ||
          transaction.transactionId.toLowerCase().includes(term) ||
          transaction.orderCode.toLowerCase().includes(term)
      );
    }

    filtered.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setFilteredTransactions(filtered);
    setCurrentPage(1);
  };

  useEffect(() => {
    applyFilters();
  }, [searchTerm]);

  const resetFilters = () => {
    setStatusFilter("all");
    setDate(undefined);
    setSearchTerm("");
    const sortedTransactions = [...transactions].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setFilteredTransactions(sortedTransactions);
    setCurrentPage(1);
  };

  const exportToExcel = () => {
    const exportData = filteredTransactions.map((transaction) => ({
      "User ID": transaction.userId,
      "Course ID": transaction.courseId,
      "Payment Amount": `${transaction.amount.toLocaleString()} VND`,
      "Created Date": format(
        new Date(transaction.createdAt),
        "dd-MM-yyyy HH:mm:ss"
      ),
      Description: transaction.description,
      "Transaction ID": transaction.transactionId,
      Status:
        transaction.status === "SUCCESS"
          ? "Paid"
          : transaction.status === "PENDING"
          ? "Pending"
          : "Cancelled",
      "Order Code": transaction.orderCode,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");

    const wscols = [
      { wch: 20 },
      { wch: 20 },
      { wch: 15 },
      { wch: 20 },
      { wch: 30 },
      { wch: 20 },
      { wch: 15 },
      { wch: 20 },
    ];
    worksheet["!cols"] = wscols;

    XLSX.writeFile(
      workbook,
      `Transactions_${format(new Date(), "yyyyMMdd_HHmmss")}.xlsx`
    );
  };

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleShowDetails = (transaction: PaymentManage) => {
    setSelectedTransaction(transaction);
    setShowDetails(true);
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-600 border-green-200 flex items-center gap-1"
          >
            <CheckCircle className="h-3 w-3" />
            Paid
          </Badge>
        );
      case "PENDING":
        return (
          <Badge
            variant="outline"
            className="bg-amber-50 text-amber-600 border-amber-200 flex items-center gap-1"
          >
            <Clock className="h-3 w-3" />
            Pending
          </Badge>
        );
      case "CANCELLED":
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-600 border-red-200 flex items-center gap-1"
          >
            <XCircle className="h-3 w-3" />
            Cancelled
          </Badge>
        );
      default:
        return status;
    }
  };

  const shortenString = (str: string) => {
    return str.length > 5 ? `${str.substring(0, 5)}...` : str;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getStatusCount = (status: string) => {
    return transactions.filter((t) => t.status === status).length;
  };

  const getTotalAmount = () => {
    return transactions
      .filter((t) => t.status === "SUCCESS")
      .reduce((sum, transaction) => sum + transaction.amount, 0)
      .toLocaleString();
  };

  return (
    <div className="p-6 max-w-[1400px]  mx-auto">
      <Card className="mb-6 h-14 border-0 shadow-sm">
        <CardHeader className="pb-3 h-5 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <CreditCard className="h-6 w-6 text-blue-600" />
            </div>
            <CardTitle className=" font-bold text-gray-800">
              PAYMENT MANAGEMENT
            </CardTitle>
          </div>
          <Badge
            variant="outline"
            className="px-3 py-1 bg-blue-50 text-blue-600 border-blue-200"
          >
            {filteredTransactions.length} Transactions
          </Badge>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="border border-gray-100 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Transactions</p>
              <p className="text-2xl font-bold text-gray-800">
                {transactions.length}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <Hash className="h-5 w-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Successful Payments</p>
              <p className="text-2xl font-bold text-green-600">
                {getStatusCount("SUCCESS")}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-100 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
              <p className="text-2xl font-bold text-blue-600">
                {getTotalAmount()} VND
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <DollarSign className="h-5 w-5 text-blue-600" />
            </div>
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
                  placeholder="Search transactions..."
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
                        : statusFilter === "SUCCESS"
                        ? "Paid"
                        : statusFilter === "PENDING"
                        ? "Pending"
                        : "Cancelled"}
                    </span>
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="SUCCESS">Paid</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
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
                onClick={applyFilters}
                className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100 hover:text-blue-700"
              >
                <Filter className="h-4 w-4 mr-2" />
                Apply Filters
              </Button>

              <Button
                variant="outline"
                onClick={resetFilters}
                className="bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>

              <Button
                variant="outline"
                className="bg-green-50 text-green-600 border-green-200 hover:bg-green-100 hover:text-green-700"
                onClick={exportToExcel}
                disabled={filteredTransactions.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
            </div>
          </div>

          {(date || statusFilter !== "all") && (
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
                      applyFilters();
                    }}
                  >
                    ×
                  </button>
                </Badge>
              )}

              {statusFilter !== "all" && (
                <Badge
                  variant="outline"
                  className={`flex items-center gap-1 px-3 py-1 ${
                    statusFilter === "SUCCESS"
                      ? "bg-green-50 text-green-600 border-green-200"
                      : statusFilter === "PENDING"
                      ? "bg-amber-50 text-amber-600 border-amber-200"
                      : "bg-red-50 text-red-600 border-red-200"
                  }`}
                >
                  {statusFilter === "SUCCESS" ? (
                    <CheckCircle className="h-3 w-3" />
                  ) : statusFilter === "PENDING" ? (
                    <Clock className="h-3 w-3" />
                  ) : (
                    <XCircle className="h-3 w-3" />
                  )}
                  Status:{" "}
                  {statusFilter === "SUCCESS"
                    ? "Paid"
                    : statusFilter === "PENDING"
                    ? "Pending"
                    : "Cancelled"}
                  <button
                    className={`ml-2 ${
                      statusFilter === "SUCCESS"
                        ? "text-green-500 hover:text-green-700"
                        : statusFilter === "PENDING"
                        ? "text-amber-500 hover:text-amber-700"
                        : "text-red-500 hover:text-red-700"
                    }`}
                    onClick={() => {
                      setStatusFilter("all");
                      applyFilters();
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
                  User ID
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Course ID
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Payment Amount
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Created Date
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Description
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Transaction ID
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Status
                </TableHead>
                <TableHead className="text-gray-700 font-semibold w-10"></TableHead>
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
                        <Skeleton className="h-6 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-40" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-6 rounded-full" />
                      </TableCell>
                    </TableRow>
                  ))
              ) : paginatedTransactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <CreditCard className="h-10 w-10 text-gray-300" />
                      <p className="text-gray-500 font-medium">
                        No transactions found
                      </p>
                      <p className="text-gray-400 text-sm">
                        Try adjusting your search or filters
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedTransactions.map((transaction) => (
                  <TableRow
                    key={transaction.transactionId}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                          <User className="h-3 w-3 text-gray-500" />
                          {shortenString(transaction.userId)}
                        </span>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 rounded-full hover:bg-blue-100"
                                onClick={() =>
                                  copyToClipboard(transaction.userId)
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
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded flex items-center gap-1">
                          <BookOpen className="h-3 w-3 text-gray-500" />
                          {shortenString(transaction.courseId)}
                        </span>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 rounded-full hover:bg-blue-100"
                                onClick={() =>
                                  copyToClipboard(transaction.courseId)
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
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="bg-green-50 text-green-600 border-green-200 font-medium"
                      >
                        {transaction.amount.toLocaleString()} VND
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {format(new Date(transaction.createdAt), "dd-MM-yyyy")}
                      <span className="text-gray-400 ml-2 text-xs">
                        {format(new Date(transaction.createdAt), "HH:mm:ss")}
                      </span>
                    </TableCell>
                    <TableCell
                      className="max-w-[150px] truncate"
                      title={transaction.description}
                    >
                      <span className="text-gray-600">
                        {shortenString(transaction.description)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                          {shortenString(transaction.transactionId)}
                        </span>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 rounded-full hover:bg-blue-100"
                                onClick={() =>
                                  copyToClipboard(transaction.transactionId)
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
                    <TableCell>
                      {getStatusDisplay(transaction.status)}
                    </TableCell>
                    <TableCell>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full hover:bg-blue-100"
                              onClick={() => handleShowDetails(transaction)}
                            >
                              <Info className="w-4 h-4 text-blue-500" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>View Details</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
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
            {filteredTransactions.length > 0
              ? (currentPage - 1) * itemsPerPage + 1
              : 0}
          </span>{" "}
          to{" "}
          <span className="font-medium text-gray-800">
            {Math.min(currentPage * itemsPerPage, filteredTransactions.length)}
          </span>{" "}
          of{" "}
          <span className="font-medium text-gray-800">
            {filteredTransactions.length}
          </span>{" "}
          entries
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-gray-200 hover:bg-blue-50 hover:text-blue-600"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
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
          </Button>
        </div>
      </div>

      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-blue-500" />
              Payment Details
            </DialogTitle>
          </DialogHeader>
          {selectedTransaction && (
            <div className="space-y-4">
              <div className="bg-blue-50 p-3 rounded-lg mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-700 font-medium">
                    Transaction Amount
                  </span>
                  <span className="text-lg font-bold text-blue-700">
                    {selectedTransaction.amount.toLocaleString()} VND
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <p className="text-xs text-gray-500">Transaction ID</p>
                  <div className="flex items-center gap-1">
                    <p className="text-sm font-medium">
                      {selectedTransaction.transactionId}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-full hover:bg-blue-100"
                      onClick={() =>
                        copyToClipboard(selectedTransaction.transactionId)
                      }
                    >
                      <Copy className="h-3 w-3 text-gray-500" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-gray-500">Order Code</p>
                  <div className="flex items-center gap-1">
                    <p className="text-sm font-medium">
                      {selectedTransaction.orderCode}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-full hover:bg-blue-100"
                      onClick={() =>
                        copyToClipboard(selectedTransaction.orderCode)
                      }
                    >
                      <Copy className="h-3 w-3 text-gray-500" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-gray-500">User ID</p>
                  <div className="flex items-center gap-1">
                    <p className="text-sm font-medium">
                      {selectedTransaction.userId}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-full hover:bg-blue-100"
                      onClick={() =>
                        copyToClipboard(selectedTransaction.userId)
                      }
                    >
                      <Copy className="h-3 w-3 text-gray-500" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-gray-500">Course ID</p>
                  <div className="flex items-center gap-1">
                    <p className="text-sm font-medium">
                      {selectedTransaction.courseId}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-full hover:bg-blue-100"
                      onClick={() =>
                        copyToClipboard(selectedTransaction.courseId)
                      }
                    >
                      <Copy className="h-3 w-3 text-gray-500" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-gray-500">Status</p>
                  <p className="text-sm font-medium">
                    {getStatusDisplay(selectedTransaction.status)}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-gray-500">Created Date</p>
                  <p className="text-sm font-medium">
                    {format(
                      new Date(selectedTransaction.createdAt),
                      "dd-MM-yyyy HH:mm:ss"
                    )}
                  </p>
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-gray-100">
                <p className="text-xs text-gray-500">Description</p>
                <p className="text-sm">{selectedTransaction.description}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default PaymentManage;
