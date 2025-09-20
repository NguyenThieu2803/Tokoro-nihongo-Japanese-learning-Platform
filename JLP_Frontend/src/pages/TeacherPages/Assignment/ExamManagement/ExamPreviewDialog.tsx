import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "../../../../components/ui/dialog";
import { apiService } from "../../../../apis/api-config";

// Interface cho dữ liệu chi tiết của bài thi
interface ExamDetail {
  examId: string;
  title: string;
  teacherName: string;
  typeOfExam: string;
  typeOfQuestion: string;
  level: string;
  createdAt: string;
  timeLimit: number;
  numberOfQuestion: number;
  questions?: {
    questionId: string;
    content: string;
    answers: { answerId: string; text: string; correct: boolean }[];
  }[];
}

interface ExamPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examId: string | null;
}

const ExamPreviewDialog: React.FC<ExamPreviewDialogProps> = ({
  open,
  onOpenChange,
  examId,
}) => {
  const [examDetail, setExamDetail] = useState<ExamDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExamDetail = async () => {
      if (!examId) return;

      setIsLoading(true);
      setError(null);
      try {
        const response = await apiService.get(`/exams/${examId}`);
        if (response.data.success) {
          setExamDetail(response.data.result);
        } else {
          throw new Error(
            response.data.message || "Do not receive valid data from API"
          );
        }
      } catch (err: any) {
        console.error("Lỗi khi fetch exam detail:", err);
        setError(err.message || "Failed to fetch exam detail");
      } finally {
        setIsLoading(false);
      }
    };

    fetchExamDetail();
  }, [examId]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-[60vw] !w-[60vw] !h-[90vh] overflow-y-auto p-8">
        <DialogTitle className="text-center text-2xl font-bold mb-6">
          Preview Exam
        </DialogTitle>
        {isLoading && (
          <div className="py-6 flex justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
          </div>
        )}
        {error && <div className="text-red-500 mt-2">{error}</div>}
        {!isLoading && !error && examDetail ? (
          <div className="space-y-6">
            {/* Thông tin bài thi */}
            <div className="border-b pb-4">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {examDetail.title}
              </h3>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Type of Exam:</span>{" "}
                {examDetail.typeOfExam}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Type of Question:</span>{" "}
                {examDetail.typeOfQuestion}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Level:</span> {examDetail.level}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Duration (minutes): </span>{" "}
                {examDetail.timeLimit}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Created Date: </span>
                {examDetail.createdAt
                  ? new Date(examDetail.createdAt).toLocaleDateString()
                  : "Invalid Date"}
              </p>
            </div>

            {/* Danh sách câu hỏi */}
            {examDetail.questions && examDetail.questions.length > 0 ? (
              <div className="space-y-4">
                {examDetail.questions.map((question, questionIndex) => (
                  <div key={question.questionId} className="mb-4">
                    <p className="font-semibold text-gray-800 mb-2">
                      Sentence {questionIndex + 1}: {question.content}
                    </p>
                    <ol className="list-decimal pl-5 space-y-1">
                      {question.answers.map((answer) => (
                        <li
                          key={answer.answerId}
                          className={`text-gray-700 ${
                            answer.correct ? "text-green-600 font-medium" : ""
                          }`}
                        >
                          {answer.text} {answer.correct && "(True)"}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No questions found for this exam.</p>
            )}
          </div>
        ) : (
          !isLoading &&
          !error && (
            <p className="text-gray-500">No exam found with the given ID.</p>
          )
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ExamPreviewDialog;
