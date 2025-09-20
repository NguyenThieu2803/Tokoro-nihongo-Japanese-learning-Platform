import { z } from 'zod';

const examFormSchema = z.object({
  examId: z.string().min(1, 'Exam is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  submittedCount: z.number(),
  isUnlimited: z.boolean().optional().default(false),
  allowViewDetail: z.boolean().optional(),
}).refine((data) => {
  // Kiểm tra startDate phải nhỏ hơn endDate
  if (data.startDate && data.endDate) {
    return new Date(data.startDate) < new Date(data.endDate);
  }
  return true;
}, {
  message: 'Start time must be earlier than end time',
  path: ['startDate'],
}).refine((data) => {
  // Nếu không phải unlimited thì submittedCount phải > 0
  return data.isUnlimited === true || data.submittedCount > 0;
}, {
  message: 'Submit times must be greater than 0',
  path: ['submittedCount'],
});

export default examFormSchema;