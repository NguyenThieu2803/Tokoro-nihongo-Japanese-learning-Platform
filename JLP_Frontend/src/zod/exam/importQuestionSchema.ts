import { z } from "zod";

export const answerSchema = z.object({
  answerId: z.string().optional(),
  text: z.string().min(1, "The answer text is required"),
  correct: z.boolean(),
});

export const questionSchema = z.object({
  questionId: z.string().optional(),
  content: z.string().min(1, "The question content is required"),
  answers: z
    .array(answerSchema)
    .min(2, "There must be at least two answers")
    .refine((answers) => answers.some((a) => a.correct), {
      message: "At least one answer must be correct",
    }),
  image: z
    .union([z.instanceof(File), z.string().url("Invalid image URL")])
    .optional(),
  audio: z
    .union([z.instanceof(File), z.string().url("Invalid audio URL")])
    .optional(),
});

export const AnswerQuestionSchema = z.object({
  typeOfQuestion: z.string().min(1, "Type of question is required"),
  level: z.string().min(1, "Level is required"),
  questions: z.array(questionSchema).min(1, "There must be at least one question"),
});
