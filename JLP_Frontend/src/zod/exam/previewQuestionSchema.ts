import { z } from "zod";

const answerSchema = z.object({
  answerId: z.string().nullable(),
  text: z.string().min(1, "Answer text cannot be empty"),
  correct: z.boolean(),
});

export const questionSchema = z.object({
  questionId: z.string().nullable(),
  content: z.string().min(1, "Question content cannot be empty"),
  typeOfQuestion: z.string().min(1, "Question type is required"),
  level: z.string().min(1, "Level is required"),
  answers: z
    .array(answerSchema)
    .min(2, "At least two answers are required")
    .refine(
      (answers) => answers.some((a) => a.correct),
      {
        message: "Must have one correct answer",
      }
    ),
});
