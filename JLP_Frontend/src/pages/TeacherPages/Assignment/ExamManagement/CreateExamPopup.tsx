import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "../../../../components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "../../../../components/ui/tabs";
import { Label } from "../../../../components/ui/label";
import { Input } from "../../../../components/ui/input";
import { Separator } from "@radix-ui/react-separator";
import { Button } from "../../../../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../components/ui/select";
import { APIResponse } from "../../../../apis/api-config";
import {
  showErrorToast,
  showSuccessToast,
  showWarningToast,
} from "../../../../utils/toast";
import { generateExam } from "../../../../apis/teacherPortalApis";
import { ExamSchema } from "../../../../zod/exam/createExamSchema";

interface CreateExamDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onReload: () => void;
}

const CreateExamDialog: React.FC<CreateExamDialogProps> = ({
  isOpen,
  onClose,
  onReload,
}) => {
  const [examTitle, setExamTitle] = useState<string>("");
  const [examType, setExamType] = useState<"quiz" | "test">("quiz");
  const [part, setPart] = useState<string>("vocabulary");
  const [numQuestions, setNumQuestions] = useState<number>(10);
  const [numQuestionsVocabulary, setNumQuestionsVocabulary] =
    useState<number>(20);
  const [numQuestionsGrammar, setNumQuestionsGrammar] = useState<number>(20);
  const [numQuestionsListening, setNumQuestionsListening] =
    useState<number>(20);
  const [timeLimit, setTimeLimit] = useState<number>(30);
  const [levelName, setLevelName] = useState<string>("N5");
  const [isCreating, setIsCreating] = useState(false);

  // Add resetForm function to clear all form fields
  const resetForm = () => {
    setExamTitle("");
    setExamType("quiz");
    setPart("vocabulary");
    setNumQuestions(10);
    setNumQuestionsVocabulary(20);
    setNumQuestionsGrammar(20);
    setNumQuestionsListening(20);
    setTimeLimit(30);
    setLevelName("N5");
    setIsCreating(false);
  };

  // Handle dialog close with form reset
  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSave = async () => {
    if (isCreating) return;
    setIsCreating(true);

    const payload =
      examType === "quiz"
        ? {
          title: examTitle,
          type: "QUIZ",
          questionType: part.toUpperCase(),
          totalQuestions: numQuestions,
          timeLimit,
          levelName,
        }
        : {
          title: examTitle,
          type: "TEST",
          vocabCount: numQuestionsVocabulary,
          grammarCount: numQuestionsGrammar,
          listeningCount: numQuestionsListening,
          timeLimit,
          levelName,
        };

    console.log("Payload gửi lên API:", payload);

    const validationResult = ExamSchema.safeParse(payload);

    if (!validationResult.success) {
      validationResult.error.errors.forEach((error) => {
        showWarningToast(error.message);
      });
      setIsCreating(false);
      return;
    }

    try {
      const data: APIResponse = await generateExam(payload);
      if (data.success) {
        resetForm(); // Also reset form after successful submission
        onClose();
        onReload();
        showSuccessToast("Created exam successfully!");
      } else {
        showErrorToast(data.message || "Failed to create exam");
      }
    } catch (error: any) {
      console.error("Error while creating exam:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "An error occurred while creating the exam";
      showErrorToast(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogTitle>Create the Exam</DialogTitle>

        <Tabs
          defaultValue={examType}
          onValueChange={(value) => setExamType(value as "quiz" | "test")}
        >
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="quiz" className="w-full">
              Quiz
            </TabsTrigger>
            <TabsTrigger value="test" className="w-full">
              Test
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="mb-4">
          <Label>Exam title</Label>
          <Input
            type="text"
            value={examTitle}
            onChange={(e) => setExamTitle(e.target.value)}
            placeholder="Type exam title here"
            className="w-full"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {examType === "quiz" ? (
            <>
              <div className="col-span-2">
                <Label>Exam Section</Label>
                <Select onValueChange={setPart} value={part}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose section" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vocabulary">Vocabulary</SelectItem>
                    <SelectItem value="grammar">Grammar</SelectItem>
                    <SelectItem value="listening">Listening</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-1">
                <Label>Number Of Question</Label>
                <Input
                  type="number"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <Label>Number Of Vocabulary</Label>
                <Input
                  type="number"
                  value={numQuestionsVocabulary}
                  onChange={(e) =>
                    setNumQuestionsVocabulary(Number(e.target.value))
                  }
                />
              </div>
              <div>
                <Label>Number Of Grammar</Label>
                <Input
                  type="number"
                  value={numQuestionsGrammar}
                  onChange={(e) =>
                    setNumQuestionsGrammar(Number(e.target.value))
                  }
                />
              </div>
              <div>
                <Label>Number of Listening</Label>
                <Input
                  type="number"
                  value={numQuestionsListening}
                  onChange={(e) =>
                    setNumQuestionsListening(Number(e.target.value))
                  }
                />
              </div>
            </>
          )}
        </div>
        <Separator />
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>Duration (minutes)</Label>
            <Input
              type="number"
              value={timeLimit}
              onChange={(e) => setTimeLimit(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <Label>Level</Label>
            <Select onValueChange={setLevelName} value={levelName}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn level" />
              </SelectTrigger>
              <SelectContent>
                {["N5", "N4", "N3", "N2", "N1"].map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button
          onClick={handleSave}
          className={`btn ${isCreating ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {!isCreating ? "Save Exam" : "Saving..."}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default CreateExamDialog;
