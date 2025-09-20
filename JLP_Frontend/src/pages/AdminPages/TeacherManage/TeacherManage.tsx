import { useEffect, useState } from "react";
import {
  Eye,
  Search,
  CheckCircle,
  Trash2,
  UserCog,
  Filter,
  Clock,
  CheckCheck,
} from "lucide-react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Avatar, AvatarImage } from "../../../components/ui/avatar";
import { TeacherDetailsDialog } from "../../AdminPages/TeacherManage/teacher-details-dialog";
import { DeleteTeacherDialog } from "../../AdminPages/TeacherManage/delete-teacher-dialog";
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
import {
  getListRequestToBecomeTeacher,
  approveRequestToBecomeTeacher,
  deleteRequestToBecomeTeacher,
} from "../../../apis/become-teacher";
import { showErrorToast, showSuccessToast } from "../../../utils/toast";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { format } from "date-fns";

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

export default function TeacherManagement() {
  const [openDetails, setOpenDetails] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openDelete, setOpenDelete] = useState(false);
  const [openActivate, setOpenActivate] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch teacher list
  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const data = await getListRequestToBecomeTeacher();
      const filteredTeachers = data.result.filter(
        (teacher: Teacher) =>
          teacher.status === "APPROVED" || teacher.status === "PENDING"
      );
      const sortedTeachers = filteredTeachers.sort(
        (a: Teacher, b: Teacher) =>
          new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      );
      setTeachers(sortedTeachers);
    } catch (error) {
      console.error("Failed to fetch teachers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter teachers based on search and status
  const filteredTeachers = teachers.filter((teacher) => {
    const fullName =
      `${teacher.user.firstName} ${teacher.user.lastName}`.toLowerCase();
    const matchesSearch =
      searchTerm === "" || fullName.includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "pending" && teacher.status === "PENDING") ||
      (statusFilter === "approved" && teacher.status === "APPROVED");

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredTeachers.length / itemsPerPage);
  const currentTeachers = filteredTeachers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const goToPage = (page: number) => setCurrentPage(page);
  const goToPreviousPage = () =>
    currentPage > 1 && setCurrentPage(currentPage - 1);
  const goToNextPage = () =>
    currentPage < totalPages && setCurrentPage(currentPage + 1);

  const handleViewDetails = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setOpenDetails(true);
  };

  const handleDelete = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setOpenDelete(true);
  };

  const handleActivate = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setOpenActivate(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedTeacher) {
      try {
        setIsProcessing(true);
        await deleteRequestToBecomeTeacher(selectedTeacher.teacherId);
        await fetchTeachers();
        showSuccessToast("Delete teacher request successfully");
        setOpenDelete(false);
      } catch {
        showErrorToast("Failed to delete teacher request");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleConfirmActivate = async () => {
    if (selectedTeacher) {
      try {
        setIsProcessing(true);
        await approveRequestToBecomeTeacher(selectedTeacher.teacherId);
        await fetchTeachers();
        showSuccessToast(
          "Teacher activated successfully and notification email sent"
        );
        setOpenActivate(false);
      } catch {
        showErrorToast("Failed to activate teacher request");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-[1400px] mx-auto">
        <Card className="border-0 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
            <p className="text-gray-500 animate-pulse">
              Loading teacher requests...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <Card className="mb-6 h-14 border-0 shadow-sm">
        <CardHeader className="pb-3 h-5 flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 p-2 rounded-lg">
              <UserCog className="h-6 w-6 text-indigo-600" />
            </div>
            <CardTitle className=" font-bold text-gray-800">
              TEACHER MANAGEMENT
            </CardTitle>
          </div>
          <Badge
            variant="outline"
            className="px-3 py-1 bg-indigo-50 text-indigo-600 border-indigo-200"
          >
            {filteredTeachers.length} Teachers
          </Badge>
        </CardHeader>
      </Card>

      <Card className="mb-6 border  border-gray-100 shadow-sm">
        <CardContent className="p-4 ">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Search by teacher name..."
                  className="pl-9 w-full bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  disabled={isProcessing}
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px] bg-gray-50 border-gray-200">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-gray-500" />
                    <SelectValue placeholder="Filter by status" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Applications</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-gray-100 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow className="hover:bg-gray-50/80">
              <TableHead className="text-gray-700 font-semibold">
                Teacher
              </TableHead>
              <TableHead className="text-gray-700 font-semibold hidden md:table-cell">
                Email
              </TableHead>
              <TableHead className="text-gray-700 font-semibold hidden md:table-cell">
                Status
              </TableHead>
              <TableHead className="text-gray-700 font-semibold hidden md:table-cell">
                Submitted
              </TableHead>
              <TableHead className="text-right pr-12 text-gray-700 font-semibold">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentTeachers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <UserCog className="h-10 w-10 text-gray-300" />
                    <p className="text-gray-500 font-medium">
                      No teacher applications found
                    </p>
                    <p className="text-gray-400 text-sm">
                      Try adjusting your search or filters
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              currentTeachers.map((teacher) => (
                <TableRow
                  key={teacher.teacherId}
                  className="hover:bg-indigo-50/30 transition-colors"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border-2 border-gray-100 shadow-sm">
                        <AvatarImage
                          src="https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"
                          alt={`${teacher.user.firstName} ${teacher.user.lastName}`}
                        />
                      </Avatar>
                      <div>
                        <div className="font-medium text-gray-800">
                          {teacher.user.firstName} {teacher.user.lastName}
                        </div>
                        <div className="text-sm text-gray-500 md:hidden">
                          {teacher.user.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-gray-600">
                    {teacher.user.email}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {teacher.status === "PENDING" ? (
                      <Badge
                        variant="outline"
                        className="bg-amber-50 text-amber-600 border-amber-200"
                      >
                        <Clock className="h-3 w-3 mr-1" />
                        Pending
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="bg-green-50 text-green-600 border-green-200"
                      >
                        <CheckCheck className="h-3 w-3 mr-1" />
                        Approved
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-gray-600">
                    {format(new Date(teacher.submittedAt), "dd MMM yyyy")}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      {teacher.status === "PENDING" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="bg-green-50 text-green-600 hover:bg-green-100 border-green-200 flex items-center gap-1"
                          onClick={() => handleActivate(teacher)}
                          disabled={isProcessing}
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span className="hidden sm:inline">Approve</span>
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border-indigo-200 flex items-center gap-1"
                        onClick={() => handleViewDetails(teacher)}
                        disabled={isProcessing}
                      >
                        <Eye className="h-4 w-4" />
                        <span className="hidden sm:inline">Details</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-red-50 text-red-600 hover:bg-red-100 border-red-200 flex items-center gap-1"
                        onClick={() => handleDelete(teacher)}
                        disabled={isProcessing}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="hidden sm:inline">Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 border-t">
          <div className="text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg mb-4 sm:mb-0">
            Showing{" "}
            <span className="font-medium text-gray-700">
              {(currentPage - 1) * itemsPerPage + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium text-gray-700">
              {Math.min(currentPage * itemsPerPage, filteredTeachers.length)}
            </span>{" "}
            of{" "}
            <span className="font-medium text-gray-700">
              {filteredTeachers.length}
            </span>{" "}
            applications
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              className="border-gray-200 hover:bg-indigo-50 hover:text-indigo-600"
              onClick={goToPreviousPage}
              disabled={currentPage === 1 || isProcessing}
            >
              Previous
            </Button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let pageToShow: number;
              if (totalPages <= 5) {
                pageToShow = i + 1;
              } else if (currentPage <= 3) {
                pageToShow = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageToShow = totalPages - 4 + i;
              } else {
                pageToShow = currentPage - 2 + i;
              }
              return (
                <Button
                  key={pageToShow}
                  variant={currentPage === pageToShow ? "default" : "outline"}
                  size="sm"
                  className={`${
                    currentPage === pageToShow
                      ? "bg-indigo-500 text-white hover:bg-indigo-600"
                      : "border-gray-200"
                  }`}
                  onClick={() => goToPage(pageToShow)}
                  disabled={isProcessing}
                >
                  {pageToShow}
                </Button>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              className="border-gray-200 hover:bg-indigo-50 hover:text-indigo-600"
              onClick={goToNextPage}
              disabled={currentPage === totalPages || isProcessing}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      <TeacherDetailsDialog
        teacher={selectedTeacher}
        open={openDetails}
        onOpenChange={setOpenDetails}
      />

      <DeleteTeacherDialog
        teacher={selectedTeacher}
        open={openDelete}
        onOpenChange={setOpenDelete}
        onConfirm={handleConfirmDelete}
      />

      <AlertDialog open={openActivate} onOpenChange={setOpenActivate}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">
              Confirm Teacher Approval
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Are you sure you want to approve {selectedTeacher?.user.firstName}{" "}
              {selectedTeacher?.user.lastName} to become a teacher? This will
              send them a notification email.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              className="border-gray-200 text-gray-700 hover:bg-gray-100 hover:text-gray-800"
              disabled={isProcessing}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-green-600 text-white hover:bg-green-700"
              onClick={handleConfirmActivate}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                  Processing...
                </div>
              ) : (
                "Approve Teacher"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
