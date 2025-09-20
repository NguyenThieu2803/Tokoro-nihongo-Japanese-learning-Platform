import React, { useEffect, useState, useCallback } from "react";
import { Button } from "../../../../../components/ui/button";
import { Trash2, UploadCloud } from "lucide-react";
import AnswerForm from "./AnswerForm";
import { Textarea } from "@headlessui/react";
import AudioPlayer from "../../../../../components/QuestionBank/AudioPlayer";
import { Question } from "../QuestionBank";
import { showWarningToast } from "../../../../../utils/toast";

interface QuestionFormProps {
  question: Question;
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
  onValidationChange?: (questionId: string, isValid: boolean) => void; // Add validation callback
}

const QuestionForm: React.FC<QuestionFormProps> = ({
  question,
  setQuestions,
  onValidationChange,
}) => {
  // Track validation state for this question
  const [isAnswersValid, setIsAnswersValid] = useState(true);
  const [isFormValid, setIsFormValid] = useState(true);

  // Handle answer validation change
  const handleAnswerValidationChange = useCallback((valid: boolean) => {
    setIsAnswersValid(valid);
  }, []);

  // Memoize the validation logic to prevent infinite renders
  const validateForm = useCallback(() => {
    const contentValid = question.content.trim().length > 0;
    const hasAnswers = (question.answers?.length || 0) > 0;

    return contentValid && hasAnswers && isAnswersValid;
  }, [question.content, question.answers, isAnswersValid]);

  // Separate useEffect for doing validation
  useEffect(() => {
    const valid = validateForm();
    setIsFormValid(valid);
  }, [validateForm]);

  // Separate useEffect for notifying parent about validation state
  useEffect(() => {
    if (onValidationChange) {
      onValidationChange(question.questionId, isFormValid);
    }
  }, [question.questionId, isFormValid, onValidationChange]);

  const handleQuestionChange = (content: string) => {
    setQuestions((prevQuestions) =>
      prevQuestions.map((q) =>
        q.questionId === question.questionId ? { ...q, content } : q
      )
    );
  };

  // Add utility function to validate file types
  const isValidFileType = (file: File, type: "image" | "audio") => {
    if (type === "image") {
      return file.type.startsWith("image/");
    } else if (type === "audio") {
      return file.type.startsWith("audio/");
    }
    return false;
  };

  const handleQuestionImageUpload = (file: File) => {
    if (!isValidFileType(file, "image")) {
      showWarningToast("Invalid file type. Please select a valid image file.");
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    setQuestions((prevQuestions) =>
      prevQuestions.map((q) =>
        q.questionId === question.questionId
          ? {
            ...q,
            image: imageUrl, // Store the URL for display
            imageFile: file, // Keep the file for later upload
          }
          : q
      )
    );
  };

  const handleQuestionAudioUpload = (file: File) => {
    if (!isValidFileType(file, "audio")) {
      showWarningToast("Invalid file type. Please select a valid audio file.");
      return;
    }

    const audioUrl = URL.createObjectURL(file);
    setQuestions((prevQuestions) =>
      prevQuestions.map((q) =>
        q.questionId === question.questionId
          ? {
            ...q,
            audio: audioUrl, // Store the URL for display
            audioFile: file, // Keep the file for later upload
          }
          : q
      )
    );
  };

  const handleRemoveMedia = (type: "image" | "audio") => {
    setQuestions((prevQuestions) =>
      prevQuestions.map((q) => {
        if (q.questionId === question.questionId) {
          const updatedQuestion = { ...q };
          if (type === "image") {
            // Revoke the object URL if it was created locally
            if (
              updatedQuestion.image &&
              updatedQuestion.image.startsWith("blob:")
            ) {
              URL.revokeObjectURL(updatedQuestion.image);
            }
            delete updatedQuestion.image;
          } else if (type === "audio") {
            // Revoke the object URL if it was created locally
            if (
              updatedQuestion.audio &&
              updatedQuestion.audio.startsWith("blob:")
            ) {
              URL.revokeObjectURL(updatedQuestion.audio);
            }
            delete updatedQuestion.audio;
          }
          return updatedQuestion;
        }
        return q;
      })
    );
  };

  const handleAddAnswer = () => {
    // Check for empty answers first
    const hasEmptyAnswers = question.answers?.some(a => !a.text.trim());

    if (hasEmptyAnswers) {
      showWarningToast("Please fill in all existing answers before adding a new one.");
      return;
    }

    setQuestions((prevQuestions) =>
      prevQuestions.map((q) =>
        q.questionId === question.questionId
          ? {
            ...q,
            answers: [
              ...(q.answers || []),
              {
                answerId: String((q.answers?.length || 0) + 1),
                text: "",
                correct: false,
              },
            ],
          }
          : q
      )
    );
  };

  const handleDeleteQuestion = () => {
    setQuestions((prevQuestions) =>
      prevQuestions.filter((q) => q.questionId !== question.questionId)
    );
  };

  return (
    <div className="border rounded-lg p-4 mb-4">
      <div className="flex space-x-2 mb-3">
        <div className="flex-1">
          <Textarea
            value={question.content}
            onChange={(e) => handleQuestionChange(e.target.value)}
            className="font-bold w-full border rounded-md border-gray-200 shadow-sm p-2"
            rows={2}
            placeholder="Typing question here..."
          />
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={() => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = "image/*";
              input.onchange = (e: any) => {
                const file = e.target.files[0];
                handleQuestionImageUpload(file);
              };
              input.click();
            }}
          >
            <UploadCloud className="mr-2 h-4 w-4" /> Image
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = "audio/*";
              input.onchange = (e: any) => {
                const file = e.target.files[0];
                handleQuestionAudioUpload(file);
              };
              input.click();
            }}
          >
            <UploadCloud className="mr-2 h-4 w-4" /> Audio
          </Button>
        </div>
      </div>

      {question.image && (
        <div className="mb-3 relative flex justify-center">
          <img
            src={question.image}
            alt="Question"
            className="max-h-96 w-auto object-contain rounded-lg"
          />
          <Button
            variant="destructive"
            size="icon"
            className="absolute top-3 right-3 h-6 w-6 p-0"
            onClick={() => handleRemoveMedia("image")}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      )}

      {question.audio && (
        <AudioPlayer
          audioUrl={question.audio}
        />
      )}

      <div className="mt-4">
        <AnswerForm
          answers={question.answers || []}
          questionId={question.questionId}
          setQuestions={setQuestions}
          onValidationChange={handleAnswerValidationChange} // Use the memoized handler
        />
      </div>

      <div className="flex space-x-2 mt-4">
        <Button variant="outline" onClick={handleAddAnswer}>
          + Add answer option
        </Button>
        <Button variant="destructive" onClick={handleDeleteQuestion}>
          <Trash2 className="mr-2 h-4 w-4" /> Remove question
        </Button>
      </div>
    </div>
  );
};

export default QuestionForm;
