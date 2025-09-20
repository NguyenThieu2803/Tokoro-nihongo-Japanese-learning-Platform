import React, { useState } from "react";
import ExcelTemplateForm from "./ExcelTemplateForm";
import { generateExcelTemplate } from "./generateExcelTemplate";
import ExportSchema from "../../../../../zod/exam/exportExcelSchema";
import { showWarningToast } from "../../../../../utils/toast";

const QuestionEditor: React.FC = () => {
  const [typeOfQuestion, setTypeOfQuestion] =
    useState<string>("Vocabulary");
  const [numQuestions, setNumQuestions] = useState<number>(5);
  const [numAnswers, setNumAnswers] = useState<number>(3);
  const [level, setLevel] = useState<string>("");

  const handleGenerate = () => {
    // Validate bằng Zod
    const result = ExportSchema.safeParse({
      typeOfQuestion,
      numQuestions,
      numAnswers,
      level
    });

    if (!result.success) {
      // Hiển thị lỗi bằng toast
      result.error.errors.forEach((err) => {
        showWarningToast(err.message);
      });
      return;
    }

    // Nếu hợp lệ thì tạo file
    generateExcelTemplate(typeOfQuestion, level, numQuestions, numAnswers);
  };

  return (
    <div>
      <ExcelTemplateForm
        typeOfQuestion={typeOfQuestion}
        numQuestions={numQuestions}
        numAnswers={numAnswers}
        level={level}
        setTypeOfQuestion={setTypeOfQuestion}
        setNumQuestions={setNumQuestions}
        setNumAnswers={setNumAnswers}
        setLevel={setLevel}
        onGenerate={handleGenerate}
      />
    </div>
  );
};

export default QuestionEditor;
