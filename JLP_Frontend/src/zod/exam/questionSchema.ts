import { z } from 'zod';
import { answerSchema } from './importQuestionSchema';
// import { AnswerSchema } from './createExamSchema';

export const QuestionSchema = z.object({
  questionId: z.string(),
  content: z.string(),
  typeOfQuestion: z.string(),
  level: z.string(),
  image: z.string().optional(),
  audio: z.string().optional(),
  answerCount: z.number().optional(),
  imageUrl: z.string().url("invalid image url").optional(),
  audioUrl: z.string().optional(),
  answers: z.array(answerSchema).optional(),
});

export type Question = z.infer<typeof QuestionSchema>;