import { useState, useEffect } from "react";
import { Button } from "../../../components/ui/button";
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
  Copy,
  Download,
  FileText,
  Filter,
  RefreshCw,
  Search,
  ShoppingCart,
} from "lucide-react";
import { getHistoryCourse } from "../../../apis/history-course";
import * as XLSX from "xlsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/badge";
import { Skeleton } from "../../../components/ui/skeleton";
import { Input } from "../../../components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../components/ui/tooltip";

interface HistoryCourseProps {
  userId: string;
  userName: string;
  courseId: string;
  title: string;
  price: number;
  createdAt: string;
}

function HistoryCourse() {
  const [date, setDate] = useState<Date>();
  const [historyCourse, setHistoryCourse] = useState<HistoryCourseProps[]>([]);
  const [filteredCourse, setFilteredCourse] = useState<HistoryCourseProps[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 7;

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        const data = await getHistoryCourse();
        const sortedTransactions = (data.result || []).sort(
          (a: HistoryCourseProps, b: HistoryCourseProps) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setHistoryCourse(sortedTransactions);
        setFilteredCourse(sortedTransactions);
      } catch (error) {
        console.error("Error fetching transactions:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  const applyFilters = () => {
    let filtered = [...historyCourse];

    if (date) {
      filtered = filtered.filter(
        (t) => new Date(t.createdAt).toDateString() === date.toDateString()
      );
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (course) =>
          course.userName.toLowerCase().includes(term) ||
          course.title.toLowerCase().includes(term) ||
          course.userId.toLowerCase().includes(term) ||
          course.courseId.toLowerCase().includes(term)
      );
    }

    filtered.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setFilteredCourse(filtered);
    setCurrentPage(1);
  };

  useEffect(() => {
    applyFilters();
  }, [searchTerm]);

  const resetFilters = () => {
    setDate(undefined);
    setSearchTerm("");
    const sortedTransactions = [...historyCourse].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setFilteredCourse(sortedTransactions);
    setCurrentPage(1);
  };

  const exportToExcel = () => {
    const exportData = filteredCourse.map((course) => ({
      "User ID": course.userId,
      "User Name": course.userName,
      "Course ID": course.courseId,
      Title: course.title,
      Price: `${course.price.toLocaleString()} VND`,
      "Created Date": format(new Date(course.createdAt), "dd-MM-yyyy HH:mm:ss"),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "History Course");

    const wscols = [
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
      { wch: 30 },
      { wch: 30 },
      { wch: 15 },
      { wch: 20 },
    ];
    worksheet["!cols"] = wscols;

    XLSX.writeFile(
      workbook,
      `History buy course_${format(new Date(), "yyyyMMdd_HHmmss")}.xlsx`
    );
  };

  const totalPages = Math.ceil(filteredCourse.length / itemsPerPage);
  const paginatedTransactions = filteredCourse.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const shortenString = (str: string) => {
    return str.length > 5 ? `${str.substring(0, 5)}...` : str;
  };

  return (
    <div className="p-6 max-w-[1400px]  mx-auto">
      <Card className="mb-6 h-14 border-0 shadow-sm">
        <CardHeader className="pb-3 h-5 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <ShoppingCart className="h-6 w-6 text-blue-600" />
            </div>
            <CardTitle className=" font-bold text-gray-800">
              HISTORY BUY COURSE
            </CardTitle>
          </div>
          <Badge
            variant="outline"
            className="px-3 py-1 bg-blue-50 text-blue-600 border-blue-200"
          >
            {filteredCourse.length} Course
          </Badge>
        </CardHeader>
      </Card>

      <Card className="mb-6 border border-gray-100 shadow-sm">
        <CardContent className="p-4 ">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, title, or ID..."
                  className="pl-9 w-full bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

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
                disabled={filteredCourse.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
            </div>
          </div>

          {date && (
            <div className="mt-3 flex items-center">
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
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50 ">
              <TableRow className="hover:bg-gray-50/80">
                <TableHead className="text-gray-700 font-semibold">
                  User ID
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  User Name
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Course ID
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Title
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Price
                </TableHead>
                <TableHead className="text-gray-700 font-semibold">
                  Created Date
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
                        <Skeleton className="h-6 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-40" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-32" />
                      </TableCell>
                    </TableRow>
                  ))
              ) : paginatedTransactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FileText className="h-10 w-10 text-gray-300" />
                      <p className="text-gray-500 font-medium">
                        No history course found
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
                    key={transaction.courseId}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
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
                    <TableCell className="font-medium">
                      {transaction.userName}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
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
                    <TableCell
                      className="max-w-[200px] truncate"
                      title={transaction.title}
                    >
                      {transaction.title}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="bg-green-50 text-green-600 border-green-200 font-medium"
                      >
                        {transaction.price.toLocaleString()} VND
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {format(new Date(transaction.createdAt), "dd-MM-yyyy")}
                      <span className="text-gray-400 ml-2 text-xs">
                        {format(new Date(transaction.createdAt), "HH:mm:ss")}
                      </span>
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
            {filteredCourse.length > 0
              ? (currentPage - 1) * itemsPerPage + 1
              : 0}
          </span>{" "}
          to{" "}
          <span className="font-medium text-gray-800">
            {Math.min(currentPage * itemsPerPage, filteredCourse.length)}
          </span>{" "}
          of{" "}
          <span className="font-medium text-gray-800">
            {filteredCourse.length}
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
    </div>
  );
}

export default HistoryCourse;
