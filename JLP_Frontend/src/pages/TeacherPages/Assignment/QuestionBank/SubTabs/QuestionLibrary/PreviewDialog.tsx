import React, { useState, useEffect, useMemo } from "react";
import { Button } from "../../../../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "../../../../../../components/ui/dialog";
import ImageUploader from "../../../../../../components/PreviewUpdateDialog/ImageUploader";
import AudioUploader from "../../../../../../components/PreviewUpdateDialog/AudioUploader";
import AnswerList from "../../../../../../components/PreviewUpdateDialog/AnswerList";
import { Question } from "../../QuestionBank";
import { Textarea } from "../../../../../../components/ui/textarea";
import { showWarningToast } from "../../../../../../utils/toast";
import { questionSchema } from "../../../../../../zod/exam/previewQuestionSchema";

interface Props {
  isOpen: boolean;
  question: Question | null;
  loading: boolean;
  onClose: () => void;
  onUpdate: (formData: FormData) => Promise<void>;
}

const PreviewDialog: React.FC<Props> = ({
  isOpen,
  question,
  loading,
  onClose,
  onUpdate,
}) => {
  const [formData, setFormData] = useState<Question | null>(null);
  const [duplicateAnswers, setDuplicateAnswers] = useState<
    Record<number, boolean>
  >({});
  const [invalidImageFile, setInvalidImageFile] = useState<boolean>(false);
  const [invalidAudioFile, setInvalidAudioFile] = useState<boolean>(false);

  // Check for duplicate answers
  const hasDuplicateAnswers = useMemo(() => {
    if (!formData?.answers || formData.answers.length <= 1) return false;

    const textMap = new Map<string, number>();
    const duplicates: Record<number, boolean> = {};
    let hasDuplicates = false;

    formData.answers.forEach((answer, index) => {
      const normalizedText = answer.text?.trim().toLowerCase() || "";
      if (!normalizedText) return;

      if (textMap.has(normalizedText)) {
        // Mark both this answer and the original as duplicates
        duplicates[index] = true;
        duplicates[textMap.get(normalizedText)!] = true;
        hasDuplicates = true;
      } else {
        textMap.set(normalizedText, index);
      }
    });

    setDuplicateAnswers(duplicates);
    return hasDuplicates;
  }, [formData?.answers]);

  // Reset form when question changes
  useEffect(() => {
    setFormData(question);
    setInvalidImageFile(false);
    setInvalidAudioFile(false);
  }, [question]);

  // Add utility function to validate file types
  const isValidFileType = (file: File, type: "image" | "audio") => {
    if (type === "image") {
      return file.type.startsWith("image/");
    } else if (type === "audio") {
      return file.type.startsWith("audio/");
    }
    return false;
  };

  // Handle form changes
  const handleImageUpload = (file: File) => {
    if (!isValidFileType(file, "image")) {
      showWarningToast("Invalid file type. Please select a valid image file.");
      setInvalidImageFile(true);
      return;
    }

    setInvalidImageFile(false);
    const imageUrl = URL.createObjectURL(file);
    setFormData((prev: any) =>
      prev
        ? {
          ...prev,
          imageUrl,
          image: file,
        }
        : null
    );
  };

  const handleAudioUpload = (file: File) => {
    if (!isValidFileType(file, "audio")) {
      showWarningToast("Invalid file type. Please select a valid audio file.");
      setInvalidAudioFile(true);
      return;
    }

    setInvalidAudioFile(false);
    const audioUrl = URL.createObjectURL(file);
    setFormData((prev: any) =>
      prev
        ? {
          ...prev,
          audioUrl,
          audio: file,
        }
        : null
    );
  };

  const handleRemoveMedia = (type: "imageUrl" | "audioUrl") => {
    if (type === "imageUrl") {
      setInvalidImageFile(false);
    } else {
      setInvalidAudioFile(false);
    }

    setFormData((prev) => {
      if (!prev) return null;

      const fileType = type === "imageUrl" ? "image" : "audio";
      const updatedData = { ...prev };

      delete updatedData[type];
      delete updatedData[fileType];

      return updatedData;
    });
  };

  const handleAnswerChange = (
    index: number,
    field: string,
    value: string | boolean
  ) => {
    setFormData((prev) => {
      if (!prev) return null;

      // If changing "correct" field and setting to true, uncheck all other answers
      if (field === "correct" && value === true) {
        return {
          ...prev,
          answers: prev.answers.map((answer, i) => ({
            ...answer,
            correct: i === index, // Only the current answer is correct
          })),
        };
      }

      // Normal field update
      return {
        ...prev,
        answers: prev.answers.map((answer, i) =>
          i === index ? { ...answer, [field]: value } : answer
        ),
      };
    });
  };

  const handleAddAnswer = () => {
    setFormData((prev: any) =>
      prev
        ? {
          ...prev,
          answers: [
            ...prev.answers,
            {
              answerId: null,
              text: "",
              correct: false,
            },
          ],
        }
        : null
    );
  };

  const handleRemoveAnswer = (index: number) => {
    setFormData((prev) =>
      prev
        ? {
          ...prev,
          answers: prev.answers.filter((_, i) => i !== index),
        }
        : null
    );
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData((prev) => (prev ? { ...prev, content: e.target.value } : null));
  };

  // Validate data before sending
  const validateData = (formDataToSend: FormData) => {
    // Check for duplicate answers first
    if (hasDuplicateAnswers) {
      showWarningToast(
        "Duplicate answers detected. Please make each answer unique."
      );
      return false;
    }

    // Extract data for validation
    const objectData = {
      questionId: formDataToSend.get("questionId"),
      content: formDataToSend.get("content"),
      typeOfQuestion: formDataToSend.get("typeOfQuestion"),
      level: formDataToSend.get("level"),
      answers: Array.from(formDataToSend.keys())
        .filter(
          (key): key is string =>
            typeof key === "string" && key.startsWith("answers")
        )
        .reduce((acc: any[], key) => {
          const match = key.match(/\[([0-9]+)\]\.(.+)/);
          if (match) {
            const index = parseInt(match[1], 10);
            const field = match[2];

            acc[index] = acc[index] || {};
            const value = formDataToSend.get(key);

            // Parse thành boolean nếu là trường `correct`
            if (field === "correct") {
              // Convert to boolean for validation but keep as string in FormData
              acc[index][field] = value === "true";
            } else {
              acc[index][field] = value;
            }
          }
          return acc;
        }, []),
    };

    // Validate with schema
    const isValid = questionSchema.safeParse(objectData);
    if (!isValid.success) {
      isValid.error.errors.forEach((err) => {
        showWarningToast(err.message);
      });
      return false;
    }

    return true;
  };

  // Prepare FormData and submit
  const handleSave = async () => {
    if (!formData) return;

    // Prepare FormData
    const formDataToSend = new FormData();

    // Add basic fields
    formDataToSend.append("questionId", formData.questionId || "");
    formDataToSend.append("content", formData.content || "");
    formDataToSend.append("typeOfQuestion", formData.typeOfQuestion || "");
    formDataToSend.append("level", formData.level || "");

    // Add existing URLs if available
    if (formData.imageUrl && !formData.imageUrl.startsWith("blob:")) {
      formDataToSend.append("imageUrl", formData.imageUrl);
    }

    if (formData.audioUrl && !formData.audioUrl.startsWith("blob:")) {
      formDataToSend.append("audioUrl", formData.audioUrl);
    }

    // Handle file uploads
    try {
      // Convert blob URLs to files if needed
      if (formData.image) {
        formDataToSend.append("image", formData.image);
      } else if (formData.imageUrl && formData.imageUrl.startsWith("blob:")) {
        const imageBlob = await fetch(formData.imageUrl).then((res) =>
          res.blob()
        );
        formDataToSend.append("image", imageBlob, "image.png");
      }

      if (formData.audio) {
        formDataToSend.append("audio", formData.audio);
      } else if (formData.audioUrl && formData.audioUrl.startsWith("blob:")) {
        const audioBlob = await fetch(formData.audioUrl).then((res) =>
          res.blob()
        );
        formDataToSend.append("audio", audioBlob, "audio.mp3");
      }

      // Add answers in the expected format
      if (formData.answers && Array.isArray(formData.answers)) {
        // Convert answers to the expected format with consistent property names
        formData.answers.forEach((answer, index) => {
          formDataToSend.append(
            `answers[${index}].answerId`,
            answer.answerId || ""
          );
          formDataToSend.append(`answers[${index}].text`, answer.text || "");
          // Ensure we use isCorrect consistently
          const correctValue =
            answer.correct !== undefined ? answer.correct : false;
          formDataToSend.append(
            `answers[${index}].correct`,
            String(correctValue)
          );
        });
      }

      // Validate the data before sending
      if (!validateData(formDataToSend)) {
        return;
      }

      // Delegate the API call to parent component
      await onUpdate(formDataToSend);
    } catch (error) {
      console.error("Error preparing form data:", error);
    }
  };

  // If no question data or dialog not open, don't render anything
  if (!isOpen || !formData) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-[90vw] md:max-w-[80vw] max-h-[90vh] p-6 overflow-auto flex flex-col">
        <DialogTitle className="text-xl">Preview Question</DialogTitle>

        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="space-y-6 overflow-y-auto flex-1 p-2">
            {/* Question content */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Question
              </label>
              <Textarea
                value={formData.content}
                onChange={handleContentChange}
                rows={4} // Increased from 3 to 4
                className="w-full border rounded-md p-2 text-base"
              />
            </div>

            {/* Image upload */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Image
              </label>
              {formData.imageUrl ? (
                <div className="relative">
                  <img
                    src={formData.imageUrl}
                    alt="Question image"
                    className="w-full rounded-md border border-gray-300"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveMedia("imageUrl")}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                    title="Remove image"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M18 6L6 18M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>
              ) : (
                <ImageUploader
                  image={null}
                  onUpload={handleImageUpload}
                  onRemove={() => handleRemoveMedia("imageUrl")}
                />
              )}
              {invalidImageFile && (
                <div className="text-red-500 p-2 bg-red-50 rounded text-sm mt-2">
                  Error: Invalid image format. Please upload a valid image file.
                </div>
              )}
            </div>

            {/* Audio upload */}
            <div>
              <AudioUploader
                audio={formData.audioUrl || null}
                onUpload={handleAudioUpload}
                onRemove={() => handleRemoveMedia("audioUrl")}
              />
              {invalidAudioFile && (
                <div className="text-red-500 p-2 bg-red-50 rounded text-sm mt-2">
                  Error: Invalid audio format. Please upload a valid audio file.
                </div>
              )}
            </div>

            {/* Answer list */}
            <AnswerList
              answers={formData.answers}
              onChange={handleAnswerChange}
              onAdd={handleAddAnswer}
              onRemove={handleRemoveAnswer}
              duplicateIndexes={duplicateAnswers}
              inputGroupName="correct-answer" // Add this prop to group radio buttons
            />

            {/* Show warning about duplicate answers if any */}
            {hasDuplicateAnswers && (
              <div className="text-red-500 p-2 bg-red-50 rounded text-sm">
                Error: Duplicate answer content detected. Please make each
                answer unique.
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <DialogFooter className="pt-4 border-t mt-4">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="px-6"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={
              loading ||
              hasDuplicateAnswers ||
              invalidImageFile ||
              invalidAudioFile
            } // Disable button when duplicates exist
            className={
              loading ||
                hasDuplicateAnswers ||
                invalidImageFile ||
                invalidAudioFile
                ? "cursor-not-allowed opacity-50 px-6"
                : "px-6"
            }
          >
            {loading ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewDialog;
