import React, { useEffect, useState, useCallback } from "react";
import { Button } from "../../../../../components/ui/button";
import { Input } from "../../../../../components/ui/input";
import { Trash2 } from "lucide-react";
import { Answer, Question } from "../QuestionBank";

interface AnswerFormProps {
  answers: Answer[];
  questionId: string;
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
  onValidationChange?: (isValid: boolean) => void; // Add validation callback
}

const AnswerForm: React.FC<AnswerFormProps> = ({
  answers,
  questionId,
  setQuestions,
  onValidationChange,
}) => {
  // Track duplicate answers by their IDs
  const [duplicateAnswerIds, setDuplicateAnswerIds] = useState<Set<string>>(new Set());
  // Track the validation state internally
  const [isValid, setIsValid] = useState<boolean>(true);

  // Memoize the validation check function to prevent infinite loops
  const checkForDuplicateAnswers = useCallback(() => {
    const duplicates = new Set<string>();
    const textMap = new Map<string, string>();

    answers.forEach((answer) => {
      const normalizedText = answer.text.trim().toLowerCase();
      if (!normalizedText) return; // Skip empty answers

      if (textMap.has(normalizedText)) {
        duplicates.add(answer.answerId || "");
        duplicates.add(textMap.get(normalizedText) || "");
      } else {
        textMap.set(normalizedText, answer.answerId || "");
      }
    });

    setDuplicateAnswerIds(duplicates);

    // Update internal validation state
    const valid = duplicates.size === 0;
    setIsValid(valid);

    return valid;
  }, [answers]);

  // Separate useEffect for performing validation
  useEffect(() => {
    checkForDuplicateAnswers();
  }, [checkForDuplicateAnswers]);

  // Separate useEffect for notifying parent of validation changes
  useEffect(() => {
    if (onValidationChange) {
      onValidationChange(isValid);
    }
  }, [isValid, onValidationChange]);

  // Set the first answer as correct when creating a new question (if no answer is correct)
  useEffect(() => {
    if (answers.length > 0 && !answers.some((a) => a.correct)) {
      setQuestions((prevQuestions) =>
        prevQuestions.map((q) => {
          if (q.questionId === questionId) {
            return {
              ...q,
              answers: q.answers?.map((a, index) => ({
                ...a,
                correct: index === 0, // Set the first answer as correct
              })),
            };
          }
          return q;
        })
      );
    }
  }, [answers, questionId, setQuestions]);

  const handleAnswerChange = (answerId: string, text: string) => {
    setQuestions((prevQuestions) =>
      prevQuestions.map((q) =>
        q.questionId === questionId
          ? {
            ...q,
            answers: q.answers?.map((a) =>
              a.answerId === answerId ? { ...a, text } : a
            ),
          }
          : q
      )
    );
  };

  const handleSetCorrectAnswer = (answerId: string) => {
    setQuestions((prevQuestions) =>
      prevQuestions.map((q) => {
        if (q.questionId === questionId) {
          return {
            ...q,
            answers: q.answers?.map((a) => ({
              ...a,
              correct: a.answerId === answerId,
            })),
          };
        }
        return q;
      })
    );
  };

  const handleDeleteAnswer = (answerId: string) => {
    setQuestions((prevQuestions) =>
      prevQuestions.map((q) => {
        if (q.questionId === questionId) {
          const updatedAnswers = q.answers
            ?.filter((a) => a.answerId !== answerId)
            .map((a, index) => ({
              ...a,
              answerId: (index + 1).toString(),
            }));

          return {
            ...q,
            answers: updatedAnswers,
          };
        }
        return q;
      })
    );
  };

  return (
    <>
      {answers.map((answer) => {
        const isDuplicate = duplicateAnswerIds.has(answer.answerId || "");
        return (
          <div
            key={answer.answerId}
            className="flex flex-col mb-2"
          >
            <div className="flex items-center space-x-2">
              <input
                type="radio"
                checked={answer.correct}
                aria-label="Choose correct answer"
                onChange={() => handleSetCorrectAnswer(answer.answerId || "")}
              />
              <Input
                value={answer.text}
                onChange={(e) =>
                  handleAnswerChange(answer.answerId || "", e.target.value)
                }
                className={`flex-grow ${isDuplicate ? 'border-red-500' : ''}`}
                placeholder="Typing answer here"
              />
              <div className="flex space-x-2">
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => handleDeleteAnswer(answer.answerId || "")}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {isDuplicate && (
              <div className="text-red-500 text-sm ml-6 mt-1">
                Answer must be unique. This content already exists in another answer.
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

export default AnswerForm;
