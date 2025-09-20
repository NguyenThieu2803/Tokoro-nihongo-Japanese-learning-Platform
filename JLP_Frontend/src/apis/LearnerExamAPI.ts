/* eslint-disable @typescript-eslint/no-explicit-any */
import { apiService } from "./api-config";

export interface ExamAvailable {
    questions: boolean;
    examId: string;
    title: string;
    type: string;
    levelName: string;
    totalQuestions: number;
    timeLimit: number;
    teacherName: string;
    createdAt: string;
    completed: boolean;
    submissionId: string | null;
    examStatus: string;
    startedAt: string;
    endedAt: string;
    learnerExamId: string | null;
}

export interface SubmissionDetailDto {
  submissionDetailId?: string;
  submissionId?: string;
  questionId: string;
  selectedAnswerId: string;
  isCorrect?: boolean;
  orderIndex: number;
}

export interface SubmissionRequest {
  examId: string;
  submissionId?: string | null;
  answers: SubmissionDetailDto[];
  remainTime?: number;
  spentTime?: number;
}

export interface QuestionResult {
  questionId: string;
  content: string;
  audioUrl: string | null;
  imageUrl: string | null;
  answers: {
    answerId: string;
    text: string;
    correct: boolean;
  }[];
}

export interface SubmissionResultResponse {
  remainTime: any;
  submissionId: string;
  examId: string;
  examTitle: string;
  score: number;
  totalCorrectAnswers: number;
  totalQuestions: number;
  submittedAt: string;
  questionResults: QuestionResult[];
  spentTime: number;
  passed: boolean;
}

export const getAvailableExams = async (): Promise<ExamAvailable[]> => {
  try {
    const response = await apiService.get('/learner/exams');
    return response.data.result;
  } catch (error) {
    console.error('Failed to get available exams:', error);
    throw error;
  }
}

export const getExamDetails = async (examId: string): Promise<ExamAvailable> => {
  try {
    const response = await apiService.get(`/learner/exams/${examId}`);
    return response.data.result;
  } catch (error) {
    console.error('Failed to get exam details:', error);
    throw error;
  }
}

export const submitExam = async (submissionData: SubmissionRequest): Promise<SubmissionResultResponse> => {
  try {
    const response = await apiService.post('/learner/exams/submit', submissionData);
    return response.data.result;
  } catch (error) {
    console.error('Failed to submit exam:', error);
    throw error;
  }
}

export const getSubmissionResults = async (examId: string): Promise<SubmissionResultResponse> => {
  try {
    const response = await apiService.get(`/learner/exams/${examId}/submission`);
    return response.data.result;
  } catch (error) {
    console.error('Failed to get submission results:', error);
    throw error;
  }
}

export const startExamSubmission = async (examId: string): Promise<SubmissionResultResponse> => {
  try {
    const response = await apiService.post(`/learner/exams/submission/start/${examId}`);
    return response.data.result;
  } catch (error) {
    console.error('Failed to start exam submission:', error);
    throw error;
  }
}

export const resumeExamSubmission = async (submissionId: string): Promise<SubmissionResultResponse> => {
  try {
    const response = await apiService.get(`/learner/exams/submission/resume/${submissionId}`);
    return response.data.result;
  } catch (error) {
    console.error('Failed to resume exam submission:', error);
    throw error;
  }
}

export const saveExamProgress = async (submissionData: SubmissionRequest): Promise<SubmissionResultResponse> => {
  try {
    const response = await apiService.post('/learner/exams/submission/save-progress', submissionData);
    return response.data.result;
  } catch (error) {
    console.error('Failed to save exam progress:', error);
    throw error;
  }


}

export const getRoomExam = async (roomId: string): Promise<ExamAvailable[]> => {
  try {
    const response = await apiService.get(`/learner/exams/room-exams?roomId=${roomId}`);
    return response.data.result;
  } catch (error) {
    console.error('Failed to get learner exam:', error);
    throw error;
  }
}

export const getExamSubmission = async (submissionId: string) => {
  try {
    const response = await apiService.get(`/learner/exams/submission/${submissionId}`);
    return response.data;
  } catch (error) {
    console.error('Failed to get exam submission:', error);
    throw error;
  }
}