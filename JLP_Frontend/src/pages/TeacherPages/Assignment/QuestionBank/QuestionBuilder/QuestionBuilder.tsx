import React, { useState, useCallback } from "react";
import { Button } from "../../../../../components/ui/button";
import ExcelImport from "./ExcelImport";
import ExamMetadataForm from "./QuestionMetadataForm";
import { Download } from "lucide-react";
import { importQuestions } from "../../../../../apis/teacherPortalApis";
import { showSuccessToast, showWarningToast } from "../../../../../utils/toast";
import { AnswerQuestionSchema } from "../../../../../zod/exam/importQuestionSchema";
import QuestionForm from "./QuestionForm";
import { Question } from "../QuestionBank";
import { APIResponse } from "../../../../../apis/api-config";
import * as ExcelJS from "exceljs";
import { ToastContainer } from "react-toastify";

// Add LoadingOverlay component
const LoadingOverlay = () => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center">
        <div className="w-16 h-16 border-4 border-t-blue-500 border-r-transparent border-b-blue-500 border-l-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-lg font-medium">Saving questions...</p>
        <p className="text-gray-500 text-sm mt-1">Please do not close or refresh this page</p>
      </div>
    </div>
  );
};

interface QuestionBuilderProps {
  onSave?: () => void;
}

const QuestionBuilder: React.FC<QuestionBuilderProps> = ({ onSave }) => {
  const [typeOfQuestion, setTypeOfQuestion] = useState<string>("");
  const [level, setLevel] = useState<string>("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [questionsValidity, setQuestionsValidity] = useState<Record<string, boolean>>({});

  // Use a memoized function to prevent unnecessary re-renders
  const handleQuestionValidationChange = useCallback((questionId: string, isValid: boolean) => {
    setQuestionsValidity(prev => {
      // Only update if the validation state has changed
      if (prev[questionId] === isValid) return prev;
      return { ...prev, [questionId]: isValid };
    });
  }, []);

  // Use a memoized function for computing form validity
  const isFormValid = useCallback(() => {
    // If we have no questions yet, form is invalid
    if (questions.length === 0) return false;

    // If type is not set, form is invalid
    if (typeOfQuestion.trim() === "") return false;

    // Check all questions have been validated and are valid
    const allQuestionsValid = questions.every(q =>
      questionsValidity[q.questionId] === true);

    return allQuestionsValid;
  }, [questions, typeOfQuestion, questionsValidity]);

  const handleFileUpload = (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    setIsLoading(true);
    setError(null);

    const file = acceptedFiles[0];
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(data);

        if (workbook.worksheets.length < 2) {
          throw new Error(
            "Excel file must have at least 2 sheets: 0_guides and 1_main."
          );
        }

        const sheet = workbook.getWorksheet("1_main");
        if (!sheet) {
          throw new Error("Sheet '1_main' not found.");
        }

        const rows: any[] = [];
        sheet.eachRow((row) => {
          if (row.values && Array.isArray(row.values)) {
            rows.push(Array.from(row.values).slice(1)); // Bỏ cột đầu tiên (index 0) vì nó là undefined trong ExcelJS
          } else {
            // Handle case where values is not an array
            const rowData: any[] = [];
            row.eachCell((cell, colNumber) => {
              rowData[colNumber] = cell.value;
            });
            rows.push(rowData.slice(1));
          }
        });

        const {
          typeOfQuestion: parsedTypeOfQuestion,
          level: parsedLevel,
          questions: parsedQuestions,
        } = parseExcelFile(rows);

        if (parsedQuestions.length === 0) {
          throw new Error("No questions found in the file.");
        }

        // Cập nhật state lên UI
        setTypeOfQuestion(parsedTypeOfQuestion);
        setLevel(parsedLevel); // Cập nhật level
        setQuestions(parsedQuestions);
      } catch (err: any) {
        console.error("Error parsing Excel file:", err);
        setError(`Can't parse this data: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  // Hàm parse file Excel
  const parseExcelFile = (
    rows: any[]
  ): { typeOfQuestion: string; level: string; questions: Question[] } => {
    const parsedQuestions: Question[] = [];
    let currentQuestion: Question | null = null;
    let parsedTypeOfQuestion = "";
    let parsedLevel = "";

    rows.forEach((row: any, index: number) => {
      // Row 1 (index 0): Headers, bỏ qua
      if (index === 0) return;

      // Row 2 (index 1): Type of Question
      if (index === 1) {
        parsedTypeOfQuestion = row[1]?.toString() || "Untitled Type";
        return;
      }

      // Row 3 (index 2): Level
      if (index === 2) {
        parsedLevel = row[1]?.toString() || "Unknown Level";
        return;
      }

      // Skip empty row (index 3) and rows before questions
      if (index < 3) return;

      const rowIndex = row[0]?.toString() || "";
      const content = row[1]?.toString() || "";
      const correctAnswer = row[2]?.toString() || "";

      // Question row (e.g., "1", "2")
      if (/^\d+$/.test(rowIndex)) {
        if (currentQuestion) {
          parsedQuestions.push(currentQuestion);
        }
        currentQuestion = {
          questionId: rowIndex,
          content,
          answers: [],
          typeOfQuestion: parsedTypeOfQuestion,
          level: parsedLevel, // Thêm level vào question object
        };
      }
      // Answer row (e.g., "1.1", "1.2")
      else if (/^\d+\.\d+$/.test(rowIndex) && currentQuestion) {
        const answerId = rowIndex.split(".")[1]; // Extract answer part as string
        const correct = correctAnswer.toLowerCase() === "x";
        currentQuestion.answers?.push({
          answerId,
          text: content,
          correct,
        });
      }
    });

    if (currentQuestion) {
      parsedQuestions.push(currentQuestion);
    }

    return {
      typeOfQuestion: parsedTypeOfQuestion,
      level: parsedLevel, // Trả về level
      questions: parsedQuestions,
    };
  };
  const createQuestionRequest = () => {
    return {
      typeOfQuestion: typeOfQuestion.toUpperCase(),
      level,
      questions: questions.map((question) => ({
        questionId: question.questionId,
        content: question.content,
        typeOfQuestion,
        answers: question.answers?.map((answer) => ({
          text: answer.text,
          correct: answer.correct,
        })),
      })),
    };
  };

  const validateQuestionRequest = (questionRequest: any) => {
    const isValid = AnswerQuestionSchema.safeParse(questionRequest);
    if (!isValid.success) {
      isValid.error.errors.forEach((err) => {
        showWarningToast(err.message);
      });
      return false;
    }
    return true;
  };

  const appendJsonToFormData = (formData: FormData, questionRequest: any) => {
    formData.append(
      "data",
      new Blob([JSON.stringify(questionRequest)], { type: "application/json" })
    );
  };

  const appendFileToFormData = async (
    formData: FormData,
    question: any,
    qIndex: number
  ) => {
    if (question.audio) {
      if (
        typeof question.audio === "string" &&
        question.audio.startsWith("blob:")
      ) {
        const audioBlob = await fetch(question.audio).then((res) => res.blob());
        formData.append(
          `question_${qIndex}_audio`,
          audioBlob,
          `audio_${qIndex}.mp3`
        );
      } else {
        formData.append(`question_${qIndex}_audio`, question.audio);
      }
    }

    if (question.image) {
      if (
        typeof question.image === "string" &&
        question.image.startsWith("blob:")
      ) {
        const imageBlob = await fetch(question.image).then((res) => res.blob());
        formData.append(
          `question_${qIndex}_image`,
          imageBlob,
          `image_${qIndex}.png`
        );
      } else {
        formData.append(`question_${qIndex}_image`, question.image);
      }
    }
  };

  const saveQuestionBlocks = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData();

      // Tạo request từ dữ liệu câu hỏi
      const questionRequest = createQuestionRequest();
      // console.log("Question request:", questionRequest);
      // Kiểm tra tính hợp lệ của request
      if (!validateQuestionRequest(questionRequest)) {
        setIsLoading(false);
        return;
      }

      // Đưa dữ liệu JSON vào formData
      appendJsonToFormData(formData, questionRequest);

      // Xử lý file (nếu có)
      await Promise.all(
        questions.map((question, qIndex) =>
          appendFileToFormData(formData, question, qIndex)
        )
      );

      console.log("Form data:", formData);

      // Gửi request lên server
      const response = await importQuestions(formData);
      const data: APIResponse = response.data;
      if (data.success) {
        showSuccessToast("Saved question list successfully");
        if (onSave) onSave(); // Call onSave callback to trigger refresh in parent component
        resetFormState();
      } else {
        throw new Error(data.message || "Failed to save questions");
      }
    } catch (err: any) {
      console.error("Error saving questions:", err);
      setError(`Failed to save questions: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const resetFormState = () => {
    setQuestions([]);
    setTypeOfQuestion("");
    setLevel("");
  };

  const exportToExcel = async (
    typeOfQuestion: string,
    level: string,
    questions: any[]
  ) => {
    const workbook = new ExcelJS.Workbook();

    // Create guide sheet
    const guideSheet = workbook.addWorksheet("0_guides");
    guideSheet.addRows([
      ["JLPT Exam Template Guide"],
      ["This sheet contains instructions on how to fill in the exam template."],
      ["Column Descriptions:"],
      ["Index - The question and answer numbering format (e.g., 1, 1.1, 1.2)."],
      ["Content - The text content of the question or answer."],
      [
        "Correct Answer - Mark 'X' if it is the correct answer, otherwise leave blank.",
      ],
      [
        "Questions must be of the same type(Vocab, Grammar, or Listening) and level(N5, N4,... N1) of the exam.",
      ],
      ["--- End of Guide ---"],
    ]);

    // Protect guide sheet
    guideSheet.protect("JLPT2025", {
      selectLockedCells: false,
      selectUnlockedCells: false,
    });

    // Create main sheet
    const mainSheet = workbook.addWorksheet("1_main");

    // Set column widths
    mainSheet.columns = [
      { header: "", key: "index", width: 20 },
      { header: "Content", key: "content", width: 150 },
      { header: "Correct Answer", key: "correct", width: 15 },
    ];

    // Style headers
    mainSheet.getRow(1).font = { bold: true };

    // Add type of question and level rows
    mainSheet.addRow(["Type of Question", typeOfQuestion, ""]);
    mainSheet.addRow(["Level", level, ""]);

    // Define question row styling
    const questionBlue = {
      type: "pattern" as const,
      pattern: "solid" as const,
      fgColor: { argb: "FFD9E1F2" },
    };

    // Add questions and answers starting from row 4
    questions.forEach((question) => {
      const qRow = mainSheet.addRow([
        question.questionId.toString(),
        question.content,
        "",
      ]);
      qRow.eachCell((cell) => {
        cell.fill = questionBlue;
      });

      question.answers?.forEach((answer: any) => {
        mainSheet.addRow([
          `${question.questionId}.${answer.answerId}`,
          answer.text,
          answer.correct ? "X" : "",
        ]);
      });
    });

    // Generate dynamic filename
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, "-");
    const fileName = `JLPT_${typeOfQuestion}_${level}_${timestamp}.xlsx`;

    // Export to file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return `${fileName} created successfully`;
  };

  const handleAddQuestion = () => {
    setQuestions((prevQuestions) => [
      ...prevQuestions,
      {
        questionId: String(prevQuestions.length + 1),
        content: "",
        answers: [],
        typeOfQuestion: typeOfQuestion,
        level: level,
      },
    ]);
  };

  return (
    <div className="p-4">
      {/* Show loading overlay when isLoading is true */}
      {isLoading && <LoadingOverlay />}

      <ToastContainer />
      <ExcelImport
        onFileUpload={handleFileUpload}
        isLoading={isLoading}
        error={error}
      />
      <ExamMetadataForm
        typeOfQuestion={typeOfQuestion}
        level={level}
        setTypeOfQuestion={setTypeOfQuestion}
        setLevel={setLevel}
      />
      {questions.map((question) => (
        <QuestionForm
          key={question.questionId}
          question={question}
          setQuestions={setQuestions}
          onValidationChange={handleQuestionValidationChange} // Pass the validation callback
        />
      ))}
      <div className="flex space-x-2">
        <Button onClick={handleAddQuestion}>+ Add Question</Button>
        <Button
          variant="default"
          onClick={saveQuestionBlocks}
          disabled={!isFormValid() || isLoading} // Use isFormValid function here
        >
          {isLoading ? "Saving..." : "Save Questions"}
        </Button>
        <Button
          variant="outline"
          onClick={() => exportToExcel(typeOfQuestion, level, questions)}
          disabled={questions.length === 0}
        >
          <Download className="mr-2 h-4 w-4" /> Export Excel
        </Button>
      </div>
      {error && <div className="text-red-500 mt-2">{error}</div>}
    </div>
  );
};

export default QuestionBuilder;
