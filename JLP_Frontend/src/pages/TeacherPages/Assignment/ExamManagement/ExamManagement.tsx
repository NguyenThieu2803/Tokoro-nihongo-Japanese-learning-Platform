import { useState, useEffect } from "react";
import { Plus, Eye, Trash, Search } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../../../components/ui/dialog";
import { Input } from "../../../../components/ui/input";
import ExamPreviewDialog from "./ExamPreviewDialog";
import CreateExamDialog from "./CreateExamPopup";
import { APIResponse } from "../../../../apis/api-config";
import { showSuccessToast, showWarningToast } from "../../../../utils/toast";
import { deleteExam, getAllExams } from "../../../../apis/teacherPortalApis";
import { BasePagination } from "../../../../components/Paginations/BasePagination";
import { ToastContainer } from "react-toastify";


// Interface cho Exam dựa trên dữ liệu API
interface Exam {
  examId: string;
  title: string;
  teacherName: string;
  typeOfExam: string;
  typeOfQuestion: string;
  level: string;
  createdAt: string;
  timeLimit: number;
  numberOfQuestion: number;
}

export default function ExamManagement() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [previewExamId, setPreviewExamId] = useState<string | null>(null);
  const [deleteExamId, setDeleteExamId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const examsPerPage = 6;

  useEffect(() => {
    const fetchExams = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data: APIResponse = await getAllExams();
        if (data.success) {
          setExams(data.result);
        } else {
          throw new Error(data.message || "Không thể lấy danh sách bài thi");
        }
      } catch (err: any) {
        console.error("Lỗi khi fetch exams:", err);
        setError(err.message || "Có lỗi xảy ra khi tải dữ liệu");
      } finally {
        setIsLoading(false);
      }
    };

    fetchExams();
  }, [reloadTrigger]);

  // Hàm xóa bài thi
  const handleDeleteExam = async () => {
    if (!deleteExamId || isDeleting) return;
    setIsDeleting(true);
    try {
      const data: APIResponse = await deleteExam(deleteExamId);
      if (data.success) {
        setExams((prevExams) =>
          prevExams.filter((exam) => exam.examId !== deleteExamId)
        );
        setIsDeleteDialogOpen(false);
        setDeleteExamId(null);
        setReloadTrigger((prev) => prev + 1);
        showSuccessToast("Deleted exam successfully");
      } else {
        // show API error message directly
        const message = data.message || "Failed to delete exam";
        showWarningToast(message);
      }
    } catch (err: any) {
      // console.error("Lỗi khi xóa bài thi:", err);
      // Try to parse error message from response if available
      let errorMessage = "Có lỗi xảy ra khi xóa bài thi";
      try {
        if (err.response?.data) {
          errorMessage = err.response.data.message || errorMessage;
        }
      } catch {}
      setError(errorMessage);
      showWarningToast(errorMessage);
      setReloadTrigger((prev) => prev + 1);
      setIsDeleteDialogOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter exams based on search term
  const filteredExams = exams.filter((exam) =>
    exam.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Updated pagination logic to use filtered exams
  const totalPages = Math.ceil(filteredExams.length / examsPerPage);
  const indexOfLastExam = currentPage * examsPerPage;
  const indexOfFirstExam = indexOfLastExam - examsPerPage;
  const currentExams = filteredExams.slice(indexOfFirstExam, indexOfLastExam);

  // Reset to first page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const onNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const onPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const onPageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="w-full p-6">
      <ToastContainer/>
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-semibold">Exam Management</h2>
        <Button
          onClick={() => setCreateOpen(true)}
          className="bg-green-500 hover:bg-green-600 text-white"
        >
          <Plus className="mr-2" /> Create Exam
        </Button>
      </div>

      {/* Search bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <Input
          type="text"
          placeholder="Search exam by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 w-full max-w-md"
        />
      </div>

      {isLoading && (
        <div className="py-6 flex justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
        </div>
      )}

      {!isLoading && !error && filteredExams.length === 0 && (
        <div className="py-6 text-center text-gray-500">
          {exams.length > 0
            ? "No exams found matching your search."
            : "No exams available."}
        </div>
      )}

      {!isLoading && !error && filteredExams.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Exam title</TableHead>
              <TableHead>Exam type</TableHead>
              <TableHead>Question type</TableHead>
              <TableHead>Level</TableHead>
              <TableHead>Duration (minutes)</TableHead>
              <TableHead>Number of Question</TableHead>
              <TableHead>Created Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentExams.map((exam) => (
              <TableRow key={exam.examId}>
                <TableCell>{exam.title}</TableCell>
                <TableCell>{exam.typeOfExam}</TableCell>
                <TableCell>{exam.typeOfQuestion}</TableCell>
                <TableCell>{exam.level}</TableCell>
                <TableCell>{exam.timeLimit}</TableCell>
                <TableCell>{exam.numberOfQuestion}</TableCell>
                <TableCell>
                  {new Date(exam.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    onClick={() => setPreviewExamId(exam.examId)}
                  >
                    <Eye className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="text-red-500"
                    onClick={() => {
                      setDeleteExamId(exam.examId);
                      setIsDeleteDialogOpen(true);
                    }}
                  >
                    <Trash className="w-5 h-5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Sử dụng ExamPagination thay cho phân trang thủ công */}
      {!isLoading && !error && (
        <BasePagination
          currentPage={currentPage}
          totalPages={totalPages}
          onNextPage={onNextPage}
          onPreviousPage={onPreviousPage}
          onPageChange={onPageChange}
        />
      )}

      <CreateExamDialog
        isOpen={isCreateOpen}
        onClose={() => setCreateOpen(false)}
        onReload={() => setReloadTrigger((prev) => prev + 1)}
      />
      <ExamPreviewDialog
        open={!!previewExamId}
        onOpenChange={() => setPreviewExamId(null)}
        examId={previewExamId}
      />

      {/* Dialog xác nhận xóa */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm delete this exam?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this exam? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setDeleteExamId(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteExam}
              className={isDeleting ? "opacity-50 cursor-not-allowed" : ""}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
