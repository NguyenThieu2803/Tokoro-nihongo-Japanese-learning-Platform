/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Clock,
  Info,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  BookOpen,
  Award,
  Flag,
  Volume2,
  Image as ImageIcon,
} from "lucide-react";
import {
  getExamDetails,
  submitExam,
  SubmissionDetailDto,
  SubmissionRequest,
  SubmissionResultResponse,
  startExamSubmission,
  resumeExamSubmission,
  saveExamProgress,
} from "../../../apis/LearnerExamAPI";
import {
  showSuccessToast,
  showErrorToast,
  showWarningToast,
} from "../../../utils/toast";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { QuestionMedia } from "../../../components/ExamCard/QuestionMedia";

interface Answer {
  answerId: string;
  text: string;
  correct: boolean;
}

interface Question {
  questionId: string;
  content: string;
  audioUrl: string | null;
  imageUrl: string | null;
  answers: Answer[];
}

interface ExamDetail {
  examId: string;
  title: string;
  type: string;
  levelName: string;
  totalQuestions: number;
  timeLimit: number;
  createdAt: string;
  completed: boolean;
  submissionId: string | null;
  teacherName: string;
  questions?: Question[]; // Make questions optional
  examStatus: string;
  startedAt: string;
  endedAt: string;
  learnerExamId: string | null;
}

// Add this new component to identify question types with visual indicators
const QuestionTypeIndicator = ({
  audioUrl,
  imageUrl,
}: {
  audioUrl: string | null;
  imageUrl: string | null;
}) => {
  if (!audioUrl && !imageUrl) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-800 mr-2">
        <BookOpen className="w-3 h-3 mr-1" />
        Text
      </span>
    );
  }

  return (
    <div className="flex gap-1">
      {audioUrl && (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-800 mr-2">
          <Volume2 className="w-3 h-3 mr-1" />
          Audio
        </span>
      )}
      {imageUrl && (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-purple-100 text-purple-800 mr-2">
          <ImageIcon className="w-3 h-3 mr-1" />
          Image
        </span>
      )}
    </div>
  );
};

export default function TakeExam() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState<ExamDetail | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [timelimit, settimelimit] = useState<number | null>(null);
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false);
  const [isTimeUpDialogOpen, setIsTimeUpDialogOpen] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [flaggedQuestions, setFlaggedQuestions] = useState<number[]>([]);
  const [viewMode, setViewMode] = useState<"all" | "single">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [_, setExamResult] = useState<SubmissionResultResponse | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    const initializeExam = async () => {
      setLoading(true);
      try {
        if (!examId) {
          throw new Error("Exam ID is undefined");
        }

        // Check if there's an existing draft (from localStorage)
        const savedSubmissionId = localStorage.getItem(`exam_draft_${examId}`);

        let response;
        const questionAnswerMap: Record<string, string> = {};

        if (savedSubmissionId) {
          // Resume from existing draft
          const result = await resumeExamSubmission(savedSubmissionId);
          console.log("Resume result:", result);
          setSubmissionId(result.submissionId);

          // Fetch exam details
          response = await getExamDetails(examId);
          console.log("Exam questions data:", response.questions);
          const timelimit = response.timeLimit * 60; // Get time limit from response
          settimelimit(timelimit); // Set time limit from response
          // Check if remainTime exists in the resume response and use it
          if (result.remainTime !== undefined && result.remainTime > 0) {
            setTimeLeft(result.remainTime / 60); // Chuyển giây thành phút
          } else if (response?.timeLimit) {
            setTimeLeft(response.timeLimit * 60);
          }

          // Create mapping between questionId and selected answers
          if (result.questionResults) {
            result.questionResults.forEach((question) => {
              if (question.answers && question.answers.length > 0) {
                // For each question, find the selected answer if any
                const selectedAnswer = question.answers.find(
                  (answer) => answer.correct
                );
                if (selectedAnswer) {
                  questionAnswerMap[question.questionId] =
                    selectedAnswer.answerId;
                  console.log(
                    `Mapped question ${question.questionId} to answer ${selectedAnswer.answerId} (marked as correct)`
                  );
                } else if (question.answers[0]) {
                  // If no answer is marked as correct, use the first one as a fallback
                  questionAnswerMap[question.questionId] =
                    question.answers[0].answerId;
                  console.log(
                    `Mapped question ${question.questionId} to answer ${question.answers[0].answerId} (first option)`
                  );
                }
              }
            });
          }
        } else {
          const result = await startExamSubmission(examId);
          setSubmissionId(result.submissionId);
          localStorage.setItem(`exam_draft_${examId}`, result.submissionId);
          // Start a new exam submission
          response = await getExamDetails(examId);
          console.log("Exam questions data:", response.questions);
          
          if (response.timeLimit) {
            setTimeLeft(response.timeLimit * 60); // Convert minutes to seconds
            settimelimit(response.timeLimit * 60); // Also set timelimit state - fix for null timelimit
          }
        }

        // Process exam data
        setExam(response as unknown as ExamDetail);

        // If we have saved answers, apply them to the correct questions based on questionId
        if (
          Object.keys(questionAnswerMap).length > 0 &&
          response.questions &&
          Array.isArray(response.questions)
        ) {
          const savedAnswers: Record<number, string> = {};

          response.questions.forEach(
            (question: { questionId: string | number }, index: number) => {
              if (questionAnswerMap[question.questionId]) {
                savedAnswers[index] = questionAnswerMap[question.questionId];
                console.log(
                  `Question at index ${index} has saved answer: ${
                    questionAnswerMap[question.questionId]
                  }`
                );
              }
            }
          );

          setAnswers(savedAnswers);
        }
        console.log("Initial auto-save after exam initialization");
        await autoSaveProgress();
      } catch (error) {
        console.error("Error initializing exam:", error);
        setError("Failed to load exam. Please try again later.");
        showErrorToast("Failed to load exam");
      } finally {
        setLoading(false);
      }
    };

    initializeExam();
  }, [examId]);

  // Auto-save feature
  const autoSaveProgress = useCallback(async () => {
    if (!submissionId) {
      console.log("Skipping auto-save: missing submissionId");
      return;
    }

    if (!examId) {
      console.log("Skipping auto-save: missing examId");
      return;
    }

    try {
      console.log("Starting auto-save...");

      // Format answers for API - Chỉ gửi câu hỏi đã được trả lời
      const formattedAnswers: SubmissionDetailDto[] = [];

      // Thêm tất cả câu hỏi vào danh sách với trạng thái hiện tại
      if (exam?.questions) {
        exam.questions.forEach((question, index) => {
          const selectedAnswerId = answers[index];
          if (selectedAnswerId && selectedAnswerId.trim() !== "") {
            // Đảm bảo answerId không rỗng
            formattedAnswers.push({
              questionId: question.questionId,
              selectedAnswerId: selectedAnswerId,
              orderIndex: index,
            });
          }
        });
      }

      const currentTimeLeft = timeLeft !== null ? timeLeft : 0;
      const remainTimeSecond = currentTimeLeft;
      const spentTimeInMinutes = Math.floor(
        ((timelimit ?? 0) - currentTimeLeft) / 60
      );

      console.log(
        `Auto-saving with remainTime: ${remainTimeSecond} minutes, spentTime: ${spentTimeInMinutes} minutes`
      );

      const submissionData: SubmissionRequest = {
        examId: examId,
        submissionId: submissionId,
        answers: formattedAnswers,
        remainTime: remainTimeSecond,
        spentTime: spentTimeInMinutes,
      };

      console.log("Sending auto-save request with data:", {
        examId,
        submissionId,
        answersCount: formattedAnswers.length,
        remainTime: remainTimeSecond,
      });

      await saveExamProgress(submissionData);
      setLastSaved(new Date());
      console.log(
        "Progress auto-saved successfully at",
        new Date().toLocaleTimeString()
      );
    } catch (error) {
      console.error("Failed to auto-save progress:", error);
    }
  }, [submissionId, examId, exam, answers, timeLeft]);

  // Set up auto-save timer 
  useEffect(() => {
    if (!submissionId) {
      console.log("Auto-save not started: waiting for submissionId");
      return;
    }

    console.log(
      "Setting up auto-save interval with submissionId:",
      submissionId
    );
    const autoSaveInterval = setInterval(() => {
      console.log(
        "Auto-save interval triggered at:",
        new Date().toLocaleTimeString()
      );
      // Call autoSaveProgress directly with the current state from this closure
      // instead of using the memoized version which has stale state
      const saveProgress = async () => {
        if (!submissionId || !examId) {
          console.log("Skipping auto-save: missing required IDs");
          return;
        }
    
        try {
          console.log("Starting auto-save with current state...");
    
          // Format answers for API using the current answers state
          const formattedAnswers: SubmissionDetailDto[] = [];
    
          // Add all answered questions to the list using current state
          if (exam?.questions) {
            exam.questions.forEach((question, index) => {
              const selectedAnswerId = answers[index];
              if (selectedAnswerId && selectedAnswerId.trim() !== "") {
                formattedAnswers.push({
                  questionId: question.questionId,
                  selectedAnswerId: selectedAnswerId,
                  orderIndex: index,
                });
              }
            });
          }
    
          const currentTimeLeft = timeLeft !== null ? timeLeft : 0;
          const remainTimeSeconds = currentTimeLeft;
          const spentTimeInMinutes = Math.floor(
            ((timelimit ?? 0) - currentTimeLeft) / 60
          );
    
          console.log(
            `Auto-saving with remainTime: ${remainTimeSeconds} seconds, spentTime: ${spentTimeInMinutes} minutes, answers: ${formattedAnswers.length}`
          );
    
          const submissionData: SubmissionRequest = {
            examId: examId,
            submissionId: submissionId,
            answers: formattedAnswers,
            remainTime: remainTimeSeconds,
            spentTime: spentTimeInMinutes,
          };
    
          console.log("Sending auto-save request with data:", {
            examId,
            submissionId,
            answersCount: formattedAnswers.length,
            remainTime: remainTimeSeconds,
          });
    
          await saveExamProgress(submissionData);
          setLastSaved(new Date());
          console.log(
            "Progress auto-saved successfully at",
            new Date().toLocaleTimeString()
          );
        } catch (error) {
          console.error("Failed to auto-save progress:", error);
        }
      };
      
      saveProgress();
    }, 1000); // Auto-save every 30 seconds (note: comment says 300000 but actual value was 30000)

    return () => {
      console.log("Cleaning up auto-save interval");
      clearInterval(autoSaveInterval);
    };
  }, [submissionId, examId, exam, answers, timeLeft, timelimit]);

  const handleManualSave = async () => {
    if (!submissionId) {
      console.log("Skipping manual save: missing submissionId");
      return;
    }

    if (!examId) {
      console.log("Skipping manual save: missing examId");
      return;
    }

    try {
      setAutoSaving(true); // Set autoSaving khi bắt đầu lưu thủ công
      console.log("Starting manual save...");

      // Format answers for API - Cải thiện formatting và chỉ gửi những câu hỏi đã trả lời
      const formattedAnswers: SubmissionDetailDto[] = [];

      // Thêm tất cả câu hỏi vào danh sách với trạng thái hiện tại
      if (exam?.questions) {
        exam.questions.forEach((question, index) => {
          // Chỉ thêm câu trả lời đã chọn
          if (answers[index]) {
            formattedAnswers.push({
              questionId: question.questionId,
              selectedAnswerId: answers[index],
              orderIndex: index,
            });
          }
        });
      }

      // Tính thời gian còn lại chính xác hơn
      const currentTimeLeft = timeLeft !== null ? timeLeft : 0;
      const remainTimeInSeacond = currentTimeLeft; // Đảm bảo thời gian còn lại ít nhất là 1 phút

      console.log(
        `Manual saving with ${remainTimeInSeacond} seconds remaining (${currentTimeLeft} seconds)`
      );

      const submissionData: SubmissionRequest = {
        examId: examId,
        submissionId: submissionId,
        answers: formattedAnswers,
        remainTime: remainTimeInSeacond,
      };

      console.log("Sending manual save request with data:", {
        examId,
        submissionId,
        answersCount: formattedAnswers.length,
        remainTime: remainTimeInSeacond,
      });

      await saveExamProgress(submissionData);
      setLastSaved(new Date());
      console.log(
        "Progress saved successfully at",
        new Date().toLocaleTimeString()
      );
      showSuccessToast("Progress saved successfully!");
    } catch (error) {
      console.error("Failed to manual save progress:", error);
      showErrorToast("Failed to save progress.");
    } finally {
      setAutoSaving(false); // Reset autoSaving sau khi lưu xong hoặc có lỗi
    }
  };

  // Add event listener for before unload
  useEffect(() => {
    const handleBeforeUnload = async (e: BeforeUnloadEvent) => {
      console.log("Page unload detected - saving progress...");

      // Kiểm tra điều kiện cần thiết trước khi save
      if (!submissionId || !examId || !exam?.questions) {
        console.log("Cannot save before unload: missing required data");
        return;
      }

      try {
        const formattedAnswers: SubmissionDetailDto[] = [];

        exam.questions.forEach((question, index) => {
          if (answers[index]) {
            formattedAnswers.push({
              questionId: question.questionId,
              selectedAnswerId: answers[index],
              orderIndex: index,
            });
          }
        });

        const currentTimeLeft = timeLeft || 0;
        const remainTimeInMinutes = Math.max(
          1,
          Math.ceil(currentTimeLeft / 60)
        );

        const submissionData: SubmissionRequest = {
          examId: examId,
          submissionId: submissionId,
          answers: formattedAnswers,
          remainTime: remainTimeInMinutes,
        };

        await saveExamProgress(submissionData);
        console.log("Progress saved before unload");
      } catch (error) {
        console.error("Failed to save before unload:", error);
      }

      // Show standard browser confirmation dialog
      e.preventDefault();
      e.returnValue =
        "You have unsaved progress. Are you sure you want to leave?";
      return e.returnValue;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [submissionId, examId, answers, exam, timeLeft]);

  // Modify the submit handler to include proper remaining time calculation
  const handleSubmit = async () => {
    if (submitting) return;

    try {
      setSubmitting(true);

      if (Object.keys(answers).length === 0) {
        showWarningToast(
          "Please answer at least one question before submitting."
        );
        setSubmitting(false);
        return;
      }

      const formattedAnswers: SubmissionDetailDto[] = [];
      if (exam?.questions) {
        exam.questions.forEach((question, index) => {
          if (answers[index]) {
            formattedAnswers.push({
              questionId: question.questionId,
              selectedAnswerId: answers[index],
              orderIndex: index,
            });
          }
        });
      }

      // Total time in seconds
      // const totalTimeInSeconds = (exam?.timeLimit ?? 0) * 60;
      // Remaining time in seconds
      const currentTimeLeft = timeLeft ?? 0;
      // Spent time in minutes (total time - remaining time)
      console.log("Current time left:", currentTimeLeft);
      console.log("Time limit:", timelimit);
      const spentTimeInMinutes =
        ((timelimit !== null ? timelimit : 0) - currentTimeLeft)/60 //minutes;
      console.log(
        `Submitting exam with spentTime: ${spentTimeInMinutes} minutes`
      );

      const submissionData: SubmissionRequest = {
        examId: examId!,
        submissionId: submissionId,
        answers: formattedAnswers,
        spentTime: spentTimeInMinutes, // Time used in minutes
      };

      console.log("Submitting exam data:", submissionData);

      const result = await submitExam(submissionData);
      setExamResult(result);

      localStorage.removeItem(`exam_draft_${examId}`);
      setIsSubmitDialogOpen(false);
      setIsTimeUpDialogOpen(false);

      showSuccessToast("Exam submitted successfully!");
      setTimeout(() => navigate("/learner/exams"), 1500);
    } catch (error) {
      console.error("Error submitting exam:", error);
      setError("Failed to submit exam. Please try again.");
      showErrorToast("Failed to submit exam. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Timer effect
  useEffect(() => {
    // Chỉ bắt đầu đếm ngược khi timeLeft đã được thiết lập từ API
    if (timeLeft !== null) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(timer);
            setIsTimeUpDialogOpen(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleAnswerSelect = (questionIndex: number, value: string) => {
    setAnswers({ ...answers, [questionIndex]: value });
  };

  const toggleFlagQuestion = (index: number) => {
    if (flaggedQuestions.includes(index)) {
      setFlaggedQuestions(flaggedQuestions.filter((q) => q !== index));
    } else {
      setFlaggedQuestions([...flaggedQuestions, index]);
    }
  };

  const goToNextQuestion = () => {
    if (exam?.questions && currentQuestionIndex < exam.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const goToPrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  // Calculate how many questions have been answered
  const answeredCount = Object.keys(answers).length;
  const progressPercentage =
    (answeredCount / (exam?.questions?.length || 0)) * 100;

  // Time calculations
  console.log("Time limit:", exam?.timeLimit);
  const timePercentage =
    timeLeft !== null ? (timeLeft / ((exam?.timeLimit ?? 0) * 60)) * 100 : 100;
  const timeUsed =
    timeLeft !== null ? (exam?.timeLimit ?? 0) * 60 - timeLeft : 0;
  const timeUsedPercentage =
    timeLeft !== null ? (timeUsed / ((exam?.timeLimit ?? 0) * 60)) * 100 : 0;

  // Time warning thresholds
  const isTimeWarning = timeLeft !== null ? timeLeft < 300 : 0; // Less than 5 minutes
  const isTimeCritical = timeLeft != null ? timeLeft < 60 : 0; // Less than 1 minute

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 min-h-[400px] flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-t-blue-600 border-b-blue-600 border-l-transparent border-r-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-lg font-medium text-gray-700">
            Loading exam details...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12 bg-red-50 rounded-lg border border-red-100">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-600">
            Error Loading Exam
          </h2>
          <p className="mt-2 text-gray-600">{error}</p>
          <button
            onClick={() => navigate(-2)}
            className="mt-6 inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Return to Exam List
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 bg-gray-50 min-h-screen">
      <ToastContainer /> {/* Add toast container */}
      {/* Header with timer and status */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-2)}
              className="text-gray-500 hover:text-gray-700 flex items-center gap-1 bg-gray-100 hover:bg-gray-200 transition-colors px-3 py-1.5 rounded-md"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Exit</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                <span>LIVE</span>
              </div>
              <h1 className="text-lg font-bold truncate max-w-[200px] md:max-w-none">
                {exam?.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-gray-500 text-sm hidden md:inline">
                Progress:
              </span>
              <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <span className="text-sm font-medium">
                {answeredCount}/{exam?.totalQuestions}
              </span>
            </div>

            <div
              className={`flex items-center gap-2 ${
                isTimeCritical
                  ? "text-red-600"
                  : isTimeWarning
                  ? "text-orange-600"
                  : "text-blue-600"
              } font-medium`}
            >
              <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    isTimeCritical
                      ? "bg-red-500 animate-pulse"
                      : isTimeWarning
                      ? "bg-orange-500"
                      : "bg-blue-500"
                  }`}
                  style={{ width: `${timePercentage}%` }}
                ></div>
              </div>
              <Clock className="h-4 w-4" />
              <span className={`${isTimeCritical ? "animate-pulse" : ""}`}>
                {formatTime(timeLeft ?? 0)}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar with question navigation */}
        <div className="lg:col-span-1 order-2 lg:order-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 sticky top-24">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-bold text-lg mb-2">Question Navigator</h2>
              <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                <span>
                  Answered: {answeredCount}/{exam?.totalQuestions}
                </span>
                <span>Flagged: {flaggedQuestions.length}</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>

            <div className="p-4">
              <div className="grid grid-cols-5 gap-2 mb-4">
                {exam?.questions?.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentQuestionIndex(index);
                      setViewMode("single");
                    }}
                    className={`h-10 w-full flex items-center justify-center rounded-md relative ${
                      currentQuestionIndex === index && viewMode === "single"
                        ? "ring-2 ring-blue-500 ring-offset-2"
                        : ""
                    } ${
                      answers[index]
                        ? "bg-green-100 text-green-800 border border-green-200"
                        : "bg-gray-100 text-gray-800 border border-gray-200 hover:bg-gray-200"
                    }`}
                  >
                    {index + 1}
                    {flaggedQuestions.includes(index) && (
                      <div className="absolute -top-1 -right-1">
                        <Flag className="h-3 w-3 text-red-500 fill-red-500" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => setViewMode("all")}
                  className={`w-full py-2 px-4 rounded-md text-sm font-medium ${
                    viewMode === "all"
                      ? "bg-blue-100 text-blue-700 border border-blue-200"
                      : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
                  }`}
                >
                  View All Questions
                </button>

                {/* New Save Progress Button */}
                <button
                  onClick={() => {
                    // Trigger manual save
                    handleManualSave();
                  }}
                  disabled={autoSaving}
                  className={`w-full py-2 px-4 flex items-center justify-center gap-2 rounded-md text-sm font-medium
                    ${
                      autoSaving
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-green-600 hover:bg-green-700 text-white"
                    } transition-colors`}
                >
                  {autoSaving ? (
                    <>
                      <div className="h-3 w-3 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M7.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V6h1a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h1v5.586l-1.293-1.293zM9 4a1 1 0 012 0v2H9V4z" />
                      </svg>
                      <span>Save Progress</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setIsSubmitDialogOpen(true)}
                  className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors"
                >
                  Submit Exam
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Time Used</span>
                <span className="text-sm font-medium">
                  {formatTime(timeUsed)}
                </span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${timeUsedPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Main content area */}
        <div className="lg:col-span-3 order-1 lg:order-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="p-6 border-b border-gray-200">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-bold mb-2">{exam?.title}</h1>
                  {/* <div className="flex flex-wrap gap-2 mb-2">
                    {exam.tags?.map((tag, index) => (
                      <span key={index} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                        {tag}
                      </span>
                    ))}
                  </div> */}
                  <p className="text-gray-600 text-sm">This is {exam?.title}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                  <div className="text-blue-700 text-xs uppercase font-semibold mb-1">
                    Questions
                  </div>
                  <div className="flex items-center">
                    <BookOpen className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-lg font-bold">
                      {exam?.totalQuestions}
                    </span>
                  </div>
                </div>

                <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                  <div className="text-green-700 text-xs uppercase font-semibold mb-1">
                    Time Limit
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-green-600 mr-2" />
                    <span className="text-lg font-bold">
                      {exam?.timeLimit} min
                    </span>
                  </div>
                </div>

                <div className="bg-purple-50 p-3 rounded-lg border border-purple-100">
                  <div className="text-purple-700 text-xs uppercase font-semibold mb-1">
                    Level
                  </div>
                  <div className="flex items-center">
                    <Award className="h-5 w-5 text-purple-600 mr-2" />
                    <span className="text-lg font-bold">{exam?.levelName}</span>
                  </div>
                </div>

                <div className="bg-amber-50 p-3 rounded-lg border border-amber-100">
                  <div className="text-amber-700 text-xs uppercase font-semibold mb-1">
                    Points
                  </div>
                  <div className="flex items-center">
                    <Award className="h-5 w-5 text-amber-600 mr-2" />
                    <span className="text-lg font-bold">
                      {exam?.totalQuestions}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {viewMode === "single" ? (
              // Single question view
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <div className="bg-blue-600 text-white h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold">
                      {currentQuestionIndex + 1}
                    </div>
                    <span className="font-medium">
                      Question {currentQuestionIndex + 1} of{" "}
                      {exam?.questions?.length || 0}
                    </span>
                    {/* Add question type indicator */}
                    {exam?.questions && (
                      <QuestionTypeIndicator
                        audioUrl={
                          exam.questions[currentQuestionIndex]?.audioUrl
                        }
                        imageUrl={
                          exam.questions[currentQuestionIndex]?.imageUrl
                        }
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleFlagQuestion(currentQuestionIndex)}
                      className={`p-2 rounded-md ${
                        flaggedQuestions.includes(currentQuestionIndex)
                          ? "bg-red-100 text-red-600"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      <Flag
                        className={`h-5 w-5 ${
                          flaggedQuestions.includes(currentQuestionIndex)
                            ? "fill-red-500"
                            : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-xl font-medium mb-4">
                    {exam?.questions &&
                      exam.questions[currentQuestionIndex]?.content}
                  </h3>

                  {/* Add media component for current question */}
                  {exam?.questions && (
                    <QuestionMedia
                      audioUrl={exam.questions[currentQuestionIndex]?.audioUrl}
                      imageUrl={exam.questions[currentQuestionIndex]?.imageUrl}
                    />
                  )}

                  <div className="space-y-3">
                    {exam?.questions &&
                      exam.questions[currentQuestionIndex]?.answers.map(
                        (option) => (
                          <div
                            key={option.answerId}
                            className={`flex items-center space-x-3 border p-4 rounded-lg hover:bg-blue-50 cursor-pointer transition-colors ${
                              answers[currentQuestionIndex] === option.answerId
                                ? "border-blue-500 bg-blue-50 shadow-sm"
                                : "border-gray-200"
                            }`}
                            onClick={() =>
                              handleAnswerSelect(
                                currentQuestionIndex,
                                option.answerId
                              )
                            }
                          >
                            <div
                              className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                                answers[currentQuestionIndex] ===
                                option.answerId
                                  ? "border-blue-500 bg-blue-500"
                                  : "border-gray-300"
                              }`}
                            >
                              {answers[currentQuestionIndex] ===
                                option.answerId && (
                                <div className="h-2 w-2 bg-white rounded-full"></div>
                              )}
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-gray-500"></span>
                              <span className="flex-grow">{option.text}</span>
                            </div>
                          </div>
                        )
                      )}
                  </div>
                </div>

                <div className="flex justify-between mt-8">
                  <button
                    onClick={goToPrevQuestion}
                    disabled={currentQuestionIndex === 0}
                    className={`px-4 py-2 rounded-md flex items-center ${
                      currentQuestionIndex === 0
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Previous
                  </button>

                  <button
                    onClick={goToNextQuestion}
                    disabled={
                      currentQuestionIndex ===
                      (exam?.questions?.length || 0) - 1
                    }
                    className={`px-4 py-2 rounded-md flex items-center ${
                      currentQuestionIndex ===
                      (exam?.questions?.length || 0) - 1
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    Next
                    <ArrowLeft className="h-4 w-4 ml-2 rotate-180" />
                  </button>
                </div>
              </div>
            ) : (
              // All questions view
              <div className="p-6">
                <div className="mb-6">
                  <h2 className="text-xl font-bold mb-4">All Questions</h2>
                  <div className="flex items-center gap-2 text-gray-600 mb-4">
                    <Info className="h-4 w-4" />
                    <span>
                      Answer all questions below. You can review your answers
                      before submitting.
                    </span>
                  </div>
                </div>

                {exam?.questions?.map((question, index) => (
                  <div
                    key={question.questionId}
                    className="border border-gray-200 rounded-lg mb-6 p-6 hover:border-blue-200 transition-colors"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2">
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            answers[index]
                              ? "bg-green-600 text-white"
                              : "bg-gray-200 text-gray-800"
                          }`}
                        >
                          {index + 1}
                        </div>
                        <span className="font-medium">
                          Question {index + 1} of {exam?.totalQuestions}
                        </span>
                        {/* Add question type indicator */}
                        <QuestionTypeIndicator
                          audioUrl={question.audioUrl}
                          imageUrl={question.imageUrl}
                        />
                        {answers[index] && (
                          <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                            Answered
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleFlagQuestion(index)}
                          className={`p-1.5 rounded-md ${
                            flaggedQuestions.includes(index)
                              ? "bg-red-100 text-red-600"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        >
                          <Flag
                            className={`h-4 w-4 ${
                              flaggedQuestions.includes(index)
                                ? "fill-red-500"
                                : ""
                            }`}
                          />
                        </button>
                        <div className="flex items-center gap-4 text-gray-500 text-sm"></div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-6">
                      <div className="flex-grow">
                        <h3 className="text-lg font-medium mb-4">
                          {question.content}
                        </h3>

                        {/* Add media component for each question */}
                        <QuestionMedia
                          audioUrl={question.audioUrl}
                          imageUrl={question.imageUrl}
                        />

                        <div className="space-y-3">
                          {question.answers.map((option) => (
                            <div
                              key={option.answerId}
                              className={`flex items-center space-x-3 border p-3 rounded-md hover:bg-blue-50 cursor-pointer transition-colors ${
                                answers[index] === option.answerId
                                  ? "border-blue-500 bg-blue-50"
                                  : "border-gray-200"
                              }`}
                              onClick={() =>
                                handleAnswerSelect(index, option.answerId)
                              }
                            >
                              <div
                                className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                                  answers[index] === option.answerId
                                    ? "border-blue-500 bg-blue-500"
                                    : "border-gray-300"
                                }`}
                              >
                                {answers[index] === option.answerId && (
                                  <div className="h-2 w-2 bg-white rounded-full"></div>
                                )}
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="font-medium text-gray-500"></span>
                                <span className="flex-grow">{option.text}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="flex justify-end mt-8">
                  <button
                    onClick={() => setIsSubmitDialogOpen(true)}
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors flex items-center"
                  >
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Submit Exam
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Submit confirmation dialog */}
      {isSubmitDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold mb-2 flex items-center">
                <HelpCircle className="h-5 w-5 text-blue-600 mr-2" />
                Submit Exam?
              </h3>
              <p className="text-gray-600">
                You have answered{" "}
                <span className="font-medium">
                  {Object.keys(answers).length}
                </span>{" "}
                out of{" "}
                <span className="font-medium">
                  {exam?.questions?.length || 0}
                </span>{" "}
                questions.
                {Object.keys(answers).length < (exam?.questions?.length || 0) &&
                  " Are you sure you want to submit without answering all questions?"}
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-b-lg">
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setIsSubmitDialogOpen(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className={`px-4 py-2 ${
                    submitting ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                  } text-white rounded-md transition-colors`}
                >
                  {submitting ? "Submitting..." : "Submit"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Time's up dialog */}
      {isTimeUpDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold mb-2 flex items-center">
                <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                Time's Up!
              </h3>
              <p className="text-gray-600">
                Your exam time has expired. Your answers will be submitted
                automatically.
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-b-lg">
              <div className="flex justify-end">
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className={`px-4 py-2 ${
                    submitting ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                  } text-white rounded-md transition-colors`}
                >
                  {submitting ? "Submitting..." : "View Results"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="fixed bottom-4 right-4 bg-white/80 backdrop-blur-sm p-2 rounded-md shadow-md">
        {autoSaving ? (
          <span className="text-xs text-gray-500">Saving...</span>
        ) : lastSaved ? (
          <span className="text-xs text-gray-500">
            Last saved: {lastSaved.toLocaleTimeString()}
          </span>
        ) : null}
      </div>
    </div>
  );
}
