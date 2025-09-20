/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from "react";
import { RefreshCw, Search } from "lucide-react";
import { Eye, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../../../../../components/ui/alert-dialog";
import {
  showErrorToast,
  showSuccessToast,
} from "../../../../../../utils/toast";
import { APIResponse } from "../../../../../../apis/api-config";
import { deleteQuestion } from "../../../../../../apis/teacherPortalApis";
import { Question } from "../../QuestionBank";
import { ToastContainer } from "react-toastify";

// Add the truncation helper
const truncateText = (text: string, maxLength = 80) => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

interface HeaderProps {
  searchQuery: string;
  onSearch: (query: string) => void;
  onRefresh?: () => void; // Add this property
}

interface CategoryFilterProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

interface TypeBadgeProps {
  type: "VOCABULARY" | "GRAMMAR" | "LISTENING";
}

interface LevelBadgeProps {
  level: "N1" | "N2" | "N3" | "N4" | "N5";
}

interface QuestionTableProps {
  questions: Question[];
  onPreview: (questionId: string) => void;
  onDeleteSuccess: (deletedId: string) => void;
  loading?: boolean;
  highlightedId?: string | null;
}

export const QuestionHeader: React.FC<HeaderProps> = ({
  searchQuery,
  onSearch,
  onRefresh,
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <h2 className="text-xl font-semibold">Question Library</h2>
    <div className="flex items-center gap-2">
      <div className="relative">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search questions..."
          className="pl-8 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      {onRefresh && (
        <button
          onClick={onRefresh}
          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full"
          title="Refresh questions"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      )}
    </div>
  </div>
);

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  activeFilter,
  onFilterChange,
}) => {
  const filters = ["ALL", "VOCABULARY", "GRAMMAR", "LISTENING"];

  return (
    <div className="flex border-b border-gray-200">
      {filters.map((filter) => (
        <button
          key={filter}
          className={`px-4 py-2 text-sm font-medium ${activeFilter === filter
            ? "text-blue-600 border-b-2 border-blue-600"
            : "text-gray-500 hover:text-gray-700"
            }`}
          onClick={() => onFilterChange(filter)}
        >
          {filter === "ALL"
            ? "All"
            : filter.charAt(0).toUpperCase() + filter.slice(1).toLowerCase()}
        </button>
      ))}
    </div>
  );
};

export const TypeBadge: React.FC<TypeBadgeProps> = ({ type }) => {
  const badgeStyles = {
    VOCABULARY: "bg-blue-100 text-blue-800",
    GRAMMAR: "bg-green-100 text-green-800",
    LISTENING: "bg-purple-100 text-purple-800",
  };

  return (
    <span className={`px-2 py-1 ${badgeStyles[type]} rounded-full text-xs`}>
      {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()}
    </span>
  );
};

export const QuestionTable: React.FC<QuestionTableProps> = ({
  questions,
  onPreview,
  onDeleteSuccess,
  loading = false,
  highlightedId = null,
}) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<string | null>(null);
  // Create a ref map to store references to content cells
  const contentRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // Add CSS styles for highlighting on component mount with even more visible styling
  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.id = 'question-highlight-styles';
    styleEl.innerHTML = `
      .question-row-highlight {
        background-color: rgba(59, 130, 246, 0.1);
        animation: highlight-pulse 3s ease-in-out;
        position: relative;
        z-index: 1;
        box-shadow: 0 0 0 2px #3b82f6;
      }
      
      @keyframes highlight-pulse {
         0% { background-color: rgba(59, 130, 246, 0.3); }
         50% { background-color: rgba(59, 130, 246, 0.1); }
         100% { background-color: rgba(59, 130, 246, 0.05); }
      }
    `;
    document.head.appendChild(styleEl);

    return () => {
      const existingStyle = document.getElementById('question-highlight-styles');
      if (existingStyle) existingStyle.remove();
    };
  }, []);

  // Function to update a specific question content cell
  // This can be exported and used from the parent component
  useEffect(() => {
    // Make this function available to the parent component through the window object
    (window as any).updateQuestionContent = (questionId: string, newContent: string) => {
      const contentElement = contentRefs.current[questionId];
      if (contentElement) {
        // Update the displayed text
        contentElement.innerText = truncateText(newContent);
        // Update the full text in the title attribute
        contentElement.title = newContent;
        return true;
      }
      return false;
    };

    return () => {
      delete (window as any).updateQuestionContent;
    };
  }, []);

  // Improved scroll to highlighted row with better timing
  useEffect(() => {
    if (highlightedId) {
      const scrollToElement = () => {
        const element = document.getElementById(`question-row-${highlightedId}`);
        if (element) {
          // Add highlight class in a non-state way to prevent re-renders
          element.classList.add('question-row-highlight');
          // Scroll to the element
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });

          // Remove the highlight class after animation completes
          setTimeout(() => {
            if (element) {
              element.classList.remove('question-row-highlight');
            }
          }, 3000);
        } else {
          // If element not found, retry once
          setTimeout(scrollToElement, 50);
        }
      };

      scrollToElement();
    }
  }, [highlightedId]);

  const handledeleteQuestion = (id: string) => {
    setQuestionToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!questionToDelete) return;
    try {
      // const response = await apiClient.delete(`/questions/${questionToDelete}`);
      const data: APIResponse = await deleteQuestion(questionToDelete);
      if (data.success) {
        showSuccessToast("Question deleted successfully!");
        onDeleteSuccess(questionToDelete);
      } else {
        showErrorToast(data.message || "Failed to delete question!");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to delete question!";
      showErrorToast(errorMessage);
    } finally {
      setDeleteDialogOpen(false);
      setQuestionToDelete(null);
    }
  };

  return (
    <div className="space-y-4">
      <ToastContainer/>
      {loading ? (
        <div className="flex justify-center items-center py-10">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Level
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Question
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Answers
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Created Date
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {questions.length !== 0 ? (
                questions.map((q) => (
                  <tr
                    key={q.questionId}
                    id={`question-row-${q.questionId}`}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <TypeBadge
                        type={q.typeOfQuestion as TypeBadgeProps["type"]}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <LevelBadge level={q.level as LevelBadgeProps["level"]} />
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <div
                        ref={el => { contentRefs.current[q.questionId] = el; }}
                        className="font-medium text-gray-900 truncate"
                        title={q.content}
                      >
                        {truncateText(q.content)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                      {q.answerCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                      {q.createdAt
                        ? new Date(q.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => onPreview(q.questionId)}
                          className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded"
                          title="Preview question"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handledeleteQuestion(q.questionId)}
                          className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded"
                          title="Delete question"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    No questions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this question? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export const LevelBadge: React.FC<LevelBadgeProps> = ({ level }) => {
  const badgeStyles = {
    N1: "bg-red-100 text-red-800",
    N2: "bg-orange-100 text-orange-800",
    N3: "bg-yellow-100 text-yellow-800",
    N4: "bg-teal-100 text-teal-800",
    N5: "bg-indigo-100 text-indigo-800",
  };

  return (
    <span className={`px-2 py-1 ${badgeStyles[level]} rounded-full text-xs`}>
      {level}
    </span>
  );
};
