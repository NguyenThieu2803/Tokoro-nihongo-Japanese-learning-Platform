import React, { useEffect, useMemo, useState } from "react";
import PreviewDialog from "./PreviewDialog";
import {
  CategoryFilter,
  QuestionHeader,
  QuestionTable,
} from "./QuestionLibraryComponents";
import axios from "axios";
import { apiService, APIResponse } from "../../../../../../apis/api-config";
import { Answer, Question } from "../../QuestionBank";
import {
  getQuestionById,
  updateQuestion,
} from "../../../../../../apis/teacherPortalApis";
import {
  showSuccessToast,
  showErrorToast,
} from "../../../../../../utils/toast";
import { BasePagination } from "../../../../../../components/Paginations/BasePagination";
import { QuestionStats } from "./QuestionStats";

interface QuestionLibraryTabProps {
  refreshTrigger?: number;
}

const QuestionLibraryTab: React.FC<QuestionLibraryTabProps> = ({ refreshTrigger = 0 }) => {
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [previewQuestionId, setPreviewQuestionId] = useState<string | null>(
    null
  );
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(
    null
  );
  const [isTableLoading, setIsTableLoading] = useState<boolean>(false);
  const [isDialogLoading, setIsDialogLoading] = useState<boolean>(false);
  const [internalRefreshTrigger, setInternalRefreshTrigger] = useState<number>(0);
  const [highlightedQuestionId, setHighlightedQuestionId] = useState<string | null>(null);

  const itemsPerPage = 10;

  // Combine external and internal refresh triggers
  const combinedRefreshTrigger = useMemo(() => refreshTrigger + internalRefreshTrigger, [refreshTrigger, internalRefreshTrigger]);

  // Fetch all questions for the table
  useEffect(() => {
    const fetchQuestions = async () => {
      setIsTableLoading(true);
      try {
        const response = await apiService.get("/questions");
        const data = response.data;

        if (data.success && Array.isArray(data.result)) {
          const mappedQuestions: Question[] = data.result.map((q: any) => ({
            questionId: q.questionId,
            content: q.content,
            audioUrl: q.audio || "",
            imageUrl: q.image || "",
            typeOfQuestion: q.typeOfQuestion.toUpperCase(),
            level: q.level,
            createdAt: q.createdAt,
            answerCount: q.numberOfAnswer,
            answers: [],
          }));
          setQuestions(mappedQuestions);
          setCurrentPage(1); // Reset currentPage về 1 khi dữ liệu được làm mới
        } else {
          console.error("Invalid data structure received from API");
          setQuestions([]);
        }
      } catch (error) {
        console.error("Failed to fetch questions:", error);
        if (axios.isAxiosError(error)) {
          console.error("Axios error:", error.response?.data || error.message);
        } else {
          console.error("Unexpected error:", error);
        }
        setQuestions([]);
      } finally {
        setIsTableLoading(false);
      }
    };

    fetchQuestions();
  }, [combinedRefreshTrigger]); // Use combinedRefreshTrigger

  // Fetch single question for preview dialog
  useEffect(() => {
    const fetchQuestionDetails = async () => {
      if (previewQuestionId) {
        setIsDialogLoading(true);
        try {
          const data: APIResponse = await getQuestionById(previewQuestionId);
          if (data.success && data.result) {
            const q = data.result;
            const question: Question = {
              questionId: q.questionId,
              content: q.content,
              imageUrl: q.image || "",
              audioUrl: q.audio || "",
              typeOfQuestion: q.typeOfQuestion.toUpperCase(),
              level: q.level,
              createdAt: q.createdAt,
              answers:
                q.answers?.map((a: Answer) => ({
                  answerId: a.answerId,
                  text: a.text,
                  correct: a.correct,
                })) || [],
            };
            setSelectedQuestion(question);
          } else {
            showErrorToast("Failed to load question details");
          }
        } catch (error) {
          console.error("Failed to fetch question:", error);
          showErrorToast("Error loading question details");
        } finally {
          setIsDialogLoading(false);
        }
      } else {
        setSelectedQuestion(null);
      }
    };

    fetchQuestionDetails();
  }, [previewQuestionId]);

  // Filter and paginate questions
  const filteredQuestions = useMemo(() => {
    return questions.filter((question) => {
      const matchesFilter =
        activeFilter.toUpperCase() === "ALL" ||
        question.typeOfQuestion.toUpperCase() === activeFilter.toUpperCase();
      const matchesSearch = question.content
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    })
      .sort((a, b) => {
        // Sort by createdAt in descending order (newest first)
        // Convert to timestamps to compare dates properly
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA; // Descending order (newest first)
      });
  }, [questions, activeFilter, searchQuery]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredQuestions.length / itemsPerPage)),
    [filteredQuestions, itemsPerPage]
  );

  const currentQuestions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredQuestions.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredQuestions, currentPage, itemsPerPage]);

  // Handlers cho ExamPagination
  const onNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const onPageChange = (page: number) => {
    setCurrentPage(page);
  };

  const onPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Other handlers
  const handlePreviewQuestion = (questionId: string) => {
    setPreviewQuestionId(questionId);
  };

  const handleClosePreview = () => {
    setPreviewQuestionId(null);
    setSelectedQuestion(null);
  };

  const handleUpdateQuestion = async (formData: FormData) => {
    if (!selectedQuestion) return;

    setIsDialogLoading(true);
    try {
      const data: APIResponse = await updateQuestion(
        selectedQuestion.questionId,
        formData
      );

      if (data.success) {
        // Prepare the updated question object
        const updatedQuestion = {
          ...selectedQuestion,
          ...(data.result || {}),
          content:
            formData.get("content")?.toString() || selectedQuestion.content,
          typeOfQuestion:
            formData.get("typeOfQuestion")?.toString().toUpperCase() ||
            selectedQuestion.typeOfQuestion,
          level: formData.get("level")?.toString() || selectedQuestion.level,
        };

        // Update the questions list first without triggering a refresh
        setQuestions((prevQuestions) =>
          prevQuestions.map((q) =>
            q.questionId === updatedQuestion.questionId ? updatedQuestion : q
          )
        );

        // Close the dialog
        handleClosePreview();

        showSuccessToast(data.message || "Question updated successfully");

        // Set highlight after dialog closes and toast shows
        // Use a short delay to ensure the DOM has updated
        setHighlightedQuestionId(updatedQuestion.questionId);

        // Trigger refresh immediately after setting the highlight
        setInternalRefreshTrigger((prev) => prev + 1);

        // Clear highlight after a short delay to allow for visual feedback
        setTimeout(() => {
          setHighlightedQuestionId(null);
        }, 3000); // Match the animation duration
      } else {
        showErrorToast(data.message || "Failed to update question");
      }
    } catch (error) {
      console.error("Error updating question:", error);
      showErrorToast("An error occurred while updating the question");
    } finally {
      setIsDialogLoading(false);
    }
  };

  const handleDeleteSuccess = (questionId: string) => {
    setQuestions((prevQuestions) =>
      prevQuestions.filter((q) => q.questionId !== questionId)
    );
    setInternalRefreshTrigger((prev) => prev + 1); // Use internal trigger for local updates
  };

  // Giả sử khi thay đổi activeFilter (chuyển tab) thì reset currentPage
  useEffect(() => {
    setCurrentPage(1); // Reset currentPage về 1 khi activeFilter thay đổi
  }, [activeFilter]);

  // Create a refresh function that can be passed to other components
  const refreshQuestions = () => {
    setInternalRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      <QuestionStats refreshTrigger={combinedRefreshTrigger} />
      <QuestionHeader
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        onRefresh={refreshQuestions}
      />
      <CategoryFilter
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      <div className="flex-1 flex flex-col overflow-auto">
        <QuestionTable
          questions={currentQuestions}
          onDeleteSuccess={handleDeleteSuccess}
          onPreview={handlePreviewQuestion}
          loading={isTableLoading}
          highlightedId={highlightedQuestionId}
        />
      </div>

      <div className="mt-auto pt-4">
        <BasePagination
          currentPage={currentPage}
          totalPages={totalPages}
          onNextPage={onNextPage}
          onPreviousPage={onPreviousPage}
          onPageChange={onPageChange}
        />
      </div>

      <PreviewDialog
        isOpen={!!previewQuestionId}
        question={selectedQuestion}
        loading={isDialogLoading}
        onUpdate={handleUpdateQuestion}
        onClose={handleClosePreview}
      />
    </div>
  );
};

export default QuestionLibraryTab;
