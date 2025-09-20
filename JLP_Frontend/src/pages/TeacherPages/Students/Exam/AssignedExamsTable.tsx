import { Trash2 } from "lucide-react";
import type { Exam } from "./ExamTab";
import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";
import { BasePagination } from "../../../../components/Paginations/BasePagination";

interface AssignedExamsTableProps {
  exams: Exam[];
  title: "Upcoming" | "In Progress" | "Finished";
  currentPage: number;
  totalPages: number;
  onDelete?: (examId: string) => void;
  onNextPage: () => void;
  isDeleting?: boolean;
  onPreviousPage: () => void;
  onPageChange: (page: number) => void;
  onClickPublish?: (examId: string) => void;
}

export function AssignedExamsTable({
  exams,
  title,
  currentPage,
  totalPages,
  onDelete,
  onNextPage,
  onPreviousPage,
  onPageChange,
}: AssignedExamsTableProps) {
  // Only show delete button for Upcoming exams
  const showDeleteButton = title === "Upcoming";

  return (
    <>
      <div className="rounded-md border">
        {exams.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="p-3 text-left font-medium">Name</th>
                <th className="p-3 text-left font-medium">Type</th>
                <th className="p-3 text-left font-medium">Questions</th>
                <th className="p-3 text-left font-medium">Duration</th>
                <th className="p-3 text-left font-medium">Status</th>
                <th className="p-3 text-left font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((exam) => (
                <tr key={exam.examId} className="border-b">
                  <td className="p-3">{exam.title}</td>
                  <td className="p-3">{exam.typeOfExam || "Standard"}</td>
                  <td className="p-3">{exam.numberOfQuestion || "N/A"}</td>
                  <td className="p-3">{exam.timeLimit} min</td>
                  <td className="p-3">
                    <Badge
                      variant={
                        title === "Upcoming"
                          ? "outline"
                          : title === "In Progress"
                          ? "secondary"
                          : "default"
                      }
                    >
                      {title}
                    </Badge>
                  </td>
                  <td className="p-3">
                    <div className="flex space-x-2">
                      {showDeleteButton && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => onDelete && onDelete(exam.examId)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex h-[200px] items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                No {title.toLowerCase()} exams found
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {title === "Upcoming"
                  ? "Publish exams to make them available to students"
                  : title === "In Progress"
                  ? "Students haven't started any exams yet"
                  : "No exams have been completed yet"}
              </p>
            </div>
          </div>
        )}
      </div>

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
