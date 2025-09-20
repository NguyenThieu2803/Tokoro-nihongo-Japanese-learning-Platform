import React from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Trash2 } from "lucide-react";
import { Answer } from "../../pages/TeacherPages/Assignment/QuestionBank/QuestionBank";

interface AnswerListProps {
  answers: Answer[];
  onChange: (index: number, field: string, value: string | boolean) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  duplicateIndexes?: Record<number, boolean>;
  inputGroupName?: string; // Add this prop for grouping radio buttons
}

const AnswerList: React.FC<AnswerListProps> = ({
  answers,
  onChange,
  onAdd,
  onRemove,
  duplicateIndexes = {},
  inputGroupName = "answer-options" // Default value if not provided
}) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium text-gray-700">Answers</h3>
        <Button onClick={onAdd} size="sm" variant="outline">
          + Add Answer
        </Button>
      </div>

      <div className="space-y-3">
        {answers.map((answer, index) => {
          const isDuplicate = duplicateIndexes[index] === true;

          return (
            <div key={index} className="flex flex-col">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  name={inputGroupName} // Add name attribute to group radio buttons
                  checked={answer.correct || false}
                  onChange={() => onChange(index, "correct", true)}
                  className="w-4 h-4"
                />
                <Input
                  value={answer.text || ""}
                  onChange={(e) => onChange(index, "text", e.target.value)}
                  className={`flex-1 ${isDuplicate ? "border-red-500" : ""}`}
                  placeholder="Answer text"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              {isDuplicate && (
                <div className="text-red-500 text-xs ml-6 mt-1">
                  Duplicate answer content detected
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AnswerList;