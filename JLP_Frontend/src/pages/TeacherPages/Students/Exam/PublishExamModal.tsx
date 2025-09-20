/* eslint-disable @typescript-eslint/no-unused-vars */
import type React from "react";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../../components/ui/dialog";
import { Exam, PublishData } from "./ExamTab";
import { format } from "date-fns";
import { Label } from "../../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../components/ui/select";
import { Card, CardContent } from "../../../../components/ui/Card";
import { Separator } from "../../../../components/ui/separator";
import { AlertCircle, Calendar, Clock } from "lucide-react";
import { Input } from "../../../../components/ui/input";
import { Checkbox } from "../../../../components/ui/checkbox";
import { Button } from "../../../../components/ui/button";
import { Alert, AlertDescription } from "../../../../components/ui/alert";
import { assignExamToStudents } from "../../../../apis/teacherPortalApis";
import { useParams } from "react-router-dom";
import { showErrorToast, showSuccessToast } from "../../../../utils/toast";
import examFormSchema from "../../../../zod/exam/publishExam";

interface PublishExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableExams: Exam[];
  onPublish: (publishData: PublishData) => void;
  preSelectedExamId?: string; // For pre-selecting an exam
}

const PublishExamModal: React.FC<PublishExamModalProps> = ({
  isOpen,
  onClose,
  availableExams,
  onPublish,
  preSelectedExamId,
}) => {
  const [selectedExamId, setSelectedExamId] = useState<string>("");
  const [startDate, setstartDate] = useState("");
  const [endDate, setendDate] = useState("");
  const [attempts, setAttempts] = useState(1);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [_, setViewResults] = useState(false);
  const [viewSubmissionDetails, setViewSubmissionDetails] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Function to reset all form fields
  const resetForm = () => {
    setSelectedExamId(preSelectedExamId || "");
    setstartDate("");
    setendDate("");
    setAttempts(1);
    setIsUnlimited(false);
    setViewResults(false);
    setViewSubmissionDetails(false);
    setError(null);
    setIsSubmitting(false);
  };

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen, preSelectedExamId]);

  // Handle modal close with reset
  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Update selected exam when ID changes
  useEffect(() => {
    if (selectedExamId) {
      const exam = availableExams.find(
        (exam) => exam.examId === selectedExamId
      );
      setSelectedExam(exam || null);
    } else {
      setSelectedExam(null);
    }
  }, [selectedExamId, availableExams]);

  // Get a default end time (24 hours after start time)
  const getDefaultendDate = () => {
    if (!startDate) return "";

    const start = new Date(startDate);
    const end = new Date(start);
    end.setHours(end.getHours() + 24);

    return format(end, "yyyy-MM-dd'T'HH:mm");
  };

  const validateDates = () => {
    if (!startDate || !endDate || !selectedExam) {
      showErrorToast("Please select start and end times for the exam");
      return false;
    }

    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Extract duration from exam and convert to minutes
    const durationStr = String(selectedExam.timeLimit || "0");
    let durationMinutes = 0;

    if (durationStr) {
      // Handle different duration formats like "60 minutes" or "1 hour"
      const minutesMatch = durationStr.match(/(\d+)\s*min/i);
      const hoursMatch = durationStr.match(/(\d+)\s*h/i);

      if (minutesMatch) {
        durationMinutes += parseInt(minutesMatch[1], 10);
      }

      if (hoursMatch) {
        durationMinutes += parseInt(hoursMatch[1], 10) * 60;
      }

      // If no specific pattern is found, try to parse as a number
      if (!minutesMatch && !hoursMatch) {
        const numericValue = parseInt(durationStr, 10);
        if (!isNaN(numericValue)) {
          durationMinutes = numericValue;
        }
      }
    }

    const requiredMinutes = durationMinutes + 15; // Duration + 15 minutes

    // Check if end time is after start time
    if (end <= start) {
      showErrorToast("End time must be after start time");
      return false;
    }

    // Calculate if there's enough time for the exam
    const differenceMs = end.getTime() - start.getTime();
    const differenceMinutes = differenceMs / (1000 * 60);

    // Check if there's enough time for the exam
    if (differenceMinutes < requiredMinutes) {
      showErrorToast(
        `Time window between start and end must be at least ${requiredMinutes} minutes (exam duration + 15 minutes)`
      );
      return false;
    }

    // Calculate if there's enough time between now and end time
    const timeRemainingMs =
      end.getTime() - Math.max(now.getTime(), start.getTime());
    const timeRemainingMinutes = timeRemainingMs / (1000 * 60);

    if (timeRemainingMinutes < requiredMinutes) {
      showErrorToast(
        `Not enough time for the exam. The time window must be at least ${requiredMinutes} minutes (exam duration + 15 minutes)`
      );
      return false;
    }

    return true;
  };

  const validatePublishData = (data: any) => {
    const isValid = examFormSchema.safeParse(data);
    if (!isValid.success) {
      isValid.error.issues.forEach((err) => {
        showErrorToast(err.message);
      });
      return false;
    }
    return true;
  };

  const { roomId } = useParams<{ roomId: string }>();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Do basic form validation first
    if (!selectedExamId) {
      showErrorToast("Please select an exam");
      return;
    }

    if (!startDate || !endDate) {
      showErrorToast("Please select start and end times for the exam");
      return;
    }

    // Now validate dates
    if (!validateDates()) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const apiPayload = {
      examId: selectedExamId,
      startDate,
      endDate,
      submittedCount: isUnlimited ? 0 : attempts,
      isUnlimited,
      allowViewDetail: viewSubmissionDetails,
    };

    if (!validatePublishData(apiPayload)) {
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await assignExamToStudents(roomId as string, apiPayload);

      if (response.success) {
        const publishPayload = {
          ...response.result,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
        };

        onPublish(publishPayload);
        showSuccessToast(response.message);
        handleClose();
      } else {
        showErrorToast(response.message);
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        "Có lỗi xảy ra khi gán bài thi, vui lòng thử lại.";
      setError(errorMessage);
      showErrorToast(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Publish Exam</DialogTitle>
          <DialogDescription>
            Publish an exam to students with specific settings
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="exam-select">Choose Exam</Label>
            <Select
              value={selectedExamId}
              onValueChange={(value) => {
                setSelectedExamId(value);
                setError(null);
              }}
            >
              <SelectTrigger id="exam-select" className="w-full">
                <SelectValue placeholder="-- Choose exam --" />
              </SelectTrigger>
              <SelectContent>
                {availableExams.length > 0 ? (
                  availableExams.map((exam) => (
                    <SelectItem key={exam.examId} value={exam.examId}>
                      {exam.title}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>
                    No exams available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {selectedExam && (
            <Card className="bg-muted/50">
              <CardContent className="pt-4 pb-2">
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type of Exam:</span>
                    <span className="font-medium">
                      {selectedExam.typeOfExam || "Standard"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Level:</span>
                    <span className="font-medium">
                      {selectedExam.level || "Standard"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Number of Question:
                    </span>
                    <span className="font-medium">
                      {selectedExam.numberOfQuestion || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-medium">
                      {selectedExam.timeLimit || "N/A"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Separator />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="start-time" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Start time
              </Label>
              <Input
                id="start-time"
                type="datetime-local"
                value={startDate}
                onChange={(e) => {
                  setstartDate(e.target.value);
                  if (e.target.value && !endDate) {
                    setendDate(getDefaultendDate());
                  }
                  setError(null);
                }}
                min={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
                className="w-full"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end-time" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                End time
              </Label>
              <Input
                id="end-time"
                type="datetime-local"
                value={endDate}
                onChange={(e) => {
                  setendDate(e.target.value);
                  setError(null);
                }}
                className="w-full"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="attempts">Submit times:</Label>
            <div className="flex items-center gap-2">
              <Input
                id="attempts"
                type="number"
                value={isUnlimited ? "" : attempts}
                onChange={(e) => {
                  setAttempts(Number.parseInt(e.target.value));
                  setError(null);
                }}
                className="w-full"
                disabled={isUnlimited}
                min="1"
              />
              <div className="flex items-center gap-1">
                <Checkbox
                  id="unlimited"
                  checked={isUnlimited}
                  onCheckedChange={(checked) => {
                    setIsUnlimited(checked === true);
                  }}
                />
                <Label htmlFor="unlimited" className="text-sm">
                  Unlimited
                </Label>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {isUnlimited
                ? "Unlimited submissions allowed!"
                : "Number of submits allowed"}
            </p>
          </div>

          <Separator />

          <div className="space-y-3">
            <Label>More settings</Label>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="view-submission"
                checked={viewSubmissionDetails}
                onCheckedChange={(checked) =>
                  setViewSubmissionDetails(checked === true)
                }
              />
              <Label htmlFor="view-submission" className="cursor-pointer">
                Allow view detail submission
              </Label>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !selectedExamId || !startDate || !endDate || isSubmitting
              }
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PublishExamModal;
