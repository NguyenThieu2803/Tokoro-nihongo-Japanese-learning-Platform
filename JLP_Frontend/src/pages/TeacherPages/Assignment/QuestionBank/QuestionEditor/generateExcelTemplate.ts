import * as ExcelJS from "exceljs";

export const generateExcelTemplate = async (
  typeOfQuestion: string,
  level: string,
  numQuestions: number,
  numAnswers: number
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
    ["Correct Answer - Mark 'X' if it is the correct answer, otherwise leave blank."],
    ["Questions must be of the same type(Vocab, Grammar, or Listening) and level(N5, N4,... N1) of the exam."],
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
    { header: "", width: 20 },
    { header: "Content", width: 150 },
    { header: "Correct Answer", width: 15 },
  ];

  // Style headers
  mainSheet.getRow(1).font = { bold: true };

  // Add type of question and level rows
  mainSheet.addRow(["Type of Question", typeOfQuestion, ""]);
  mainSheet.addRow(["Level", level, ""]);

  // Define colors
  const questionBlue = {
    type: "pattern" as const,
    pattern: "solid" as const,
    fgColor: { argb: "FFD9E1F2" },
  };

  // Sample vocabulary question and answers for the first block
  const sampleData = [
    ["1", "What is the meaning of 「おはよう」?", ""],
    ["1.1", "Good morning", "X"],
    ["1.2", "Good evening", ""],
    ["1.3", "Good night", ""],
  ];

  for (let i = 1; i <= numQuestions; i++) {
    let questionText = "";
    let correctAnswer = "";

    // For the first question, use sample data
    if (i === 1) {
      questionText = sampleData[0][1];
      correctAnswer = sampleData[0][2];
    }

    // Add question row with index as string
    const qRow = mainSheet.addRow([i.toString(), questionText, correctAnswer]);
    qRow.eachCell((cell) => {
      cell.fill = questionBlue;
    });

    // Add answer rows
    for (let j = 1; j <= numAnswers; j++) {
      let answerText = "";
      let isCorrect = "";

      // For the first question's answers, use sample data
      if (i === 1 && j <= sampleData.length - 1) {
        answerText = sampleData[j][1];
        isCorrect = sampleData[j][2];
      }

      mainSheet.addRow([`${i}.${j}`, answerText, isCorrect]);
    }
  }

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