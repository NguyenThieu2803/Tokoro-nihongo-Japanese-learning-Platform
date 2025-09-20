import { Button } from "../../../../components/ui/button";
import { Badge } from "../../../../components/ui/badge";
import { BasePagination } from "../../../../components/Paginations/BasePagination";
import type { Exam } from "./ExamTab";

interface AvailableExamsTableProps {
  exams: Exam[];
  currentPage: number;
  totalPages: number;
  onClickPublish: (publishData: any) => void; // Đã đổi tên prop từ onPublish thành onClickPublish
  onNextPage: () => void;
  onPreviousPage: () => void;
  onPageChange: (page: number) => void;
}

export function AvailableExamsTable({
  exams,
  currentPage,
  totalPages,
  onClickPublish, // Đảm bảo sử dụng đúng tên prop
  onNextPage,
  onPreviousPage,
  onPageChange,
}: AvailableExamsTableProps) {
  return (
    <>
      <div className="rounded-md border">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="p-3 text-left font-medium">Name</th>
              <th className="p-3 text-left font-medium">Type</th>
              <th className="p-3 text-left font-medium">Questions</th>
              <th className="p-3 text-left font-medium">Duration</th>
              <th className="p-3 text-left font-medium">Status</th>
              <th className="p-3 text-left font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {exams.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-3 text-center text-gray-500">
                  No available exams found
                </td>
              </tr>
            ) : (
              exams.map((exam) => (
                <tr key={exam.examId} className="border-b">
                  <td className="p-3">{exam.title}</td>
                  <td className="p-3">{exam.typeOfExam || "Standard"}</td>
                  <td className="p-3">{exam.numberOfQuestion || "N/A"}</td>
                  <td className="p-3">{exam.timeLimit} min</td>
                  <td className="p-3">
                    {exam.isPublished ? (
                      <Badge variant="secondary">Published</Badge>
                    ) : (
                      <Badge variant="outline">Available</Badge>
                    )}
                  </td>
                  <td className="p-3">
                    <Button
                      size="sm"
                      onClick={() => onClickPublish(exam.examId)}
                      variant="outline"
                      className="hover:bg-blue-50 text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      Publish
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <BasePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onNextPage={onNextPage}
        onPreviousPage={onPreviousPage}
        onPageChange={onPageChange}
      />
    </>
  );
}
