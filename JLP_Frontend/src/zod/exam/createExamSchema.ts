import { z } from "zod";

export const ExamSchema = z
  .object({
    title: z
      .string()
      .min(1, "Exam title is required")
      .max(255, "Exam title must be at most 255 characters"),
    type: z.enum(["QUIZ", "TEST"], {
      errorMap: () => ({ message: "Invalid exam type" }),
    }),
    questionType: z
      .enum(["VOCABULARY", "GRAMMAR", "LISTENING"], {
        errorMap: () => ({ message: "Invalid part selected" }),
      })
      .optional(),
    totalQuestions: z
      .number()
      .int("Number of questions must be an integer")
      .positive("Number of questions must be greater than 0")
      .optional(),
    vocabCount: z
      .number()
      .int("Number of vocabulary questions must be an integer")
      .positive("Number of vocabulary questions must be greater than 0")
      .optional(),
    grammarCount: z
      .number()
      .int("Number of grammar questions must be an integer")
      .positive("Number of grammar questions must be greater than 0")
      .optional(),
    listeningCount: z
      .number()
      .int("Number of listening questions must be an integer")
      .positive("Number of listening questions must be greater than 0")
      .optional(),
    timeLimit: z
      .number()
      .int("Duration must be an integer")
      .positive("Duration must be greater than 0")
      .max(120, "Duration must be at most 120 minutes"),
    levelName: z.enum(["N5", "N4", "N3", "N2", "N1"], {
      errorMap: () => ({ message: "Invalid level selected" }),
    }),
  })
  .refine(
    (data) => {
      if (data.type === "QUIZ" && (!data.questionType || !data.totalQuestions)) {
        return false;
      }
      return true;
    },
    {
      message: "For QUIZ type, 'questionType' and 'totalQuestions' are required",
      path: ["questionType", "totalQuestions"],
    }
  )
  .refine(
    (data) => {
      if (
        data.type === "TEST" &&
        (!data.vocabCount || !data.grammarCount || !data.listeningCount)
      ) {
        return false;
      }
      return true;
    },
    {
      message:
        "For TEST type, 'vocabCount', 'grammarCount', and 'listeningCount' are required",
      path: ["vocabCount", "grammarCount", "listeningCount"],
    }
  );
