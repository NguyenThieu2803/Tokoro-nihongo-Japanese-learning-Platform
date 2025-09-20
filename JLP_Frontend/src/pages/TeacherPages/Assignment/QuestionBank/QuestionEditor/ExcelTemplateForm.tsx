import React from "react";
import { Label } from "../../../../../components/ui/label";
import { Input } from "../../../../../components/ui/input";
import { Button } from "../../../../../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../../../../components/ui/select";

interface ExcelTemplateFormProps {
  typeOfQuestion: string;
  numQuestions: number;
  numAnswers: number;
  level: string;
  setTypeOfQuestion: (title: string) => void;
  setNumQuestions: (numQuestions: number) => void;
  setNumAnswers: (numAnswers: number) => void;
  setLevel: (level: string) => void;
  onGenerate: () => void;
}

const ExcelTemplateForm: React.FC<ExcelTemplateFormProps> = ({
  typeOfQuestion,
  numQuestions,
  numAnswers,
  level,
  setTypeOfQuestion,
  setNumQuestions,
  setNumAnswers,
  setLevel,
  onGenerate,
}) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md mb-4">
      <h1 className="text-xl font-bold mb-4 text-center">
        Create Excel Template
      </h1>
      <div className="grid grid-cols-2 gap-4">
        <div className="mb-4">
          <Label className="block mb-1">Type of Question</Label>
          <Select onValueChange={setTypeOfQuestion} value={typeOfQuestion}>
        <SelectTrigger className="w-full">
          {typeOfQuestion || "Choose type of question"}
        </SelectTrigger>
            <SelectContent>
              {["Vocabulary", "Grammar", "Listening"].map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
        </SelectContent>
          </Select>
        </div>
        <div className="mb-4">
          <Label className="block mb-1">Level</Label>
          <Select onValueChange={setLevel} value={level}>
        <SelectTrigger className="w-full">
          {level || "Choose level"}
        </SelectTrigger>
        <SelectContent>
          {["N1", "N2", "N3", "N4", "N5"].map((level) => (
            <SelectItem key={level} value={level}>
              {level}
            </SelectItem>
          ))}
        </SelectContent>
          </Select>
        </div>
      </div>
      <div className="mb-4">
        <Label className="block mb-1">Number of questions for each type</Label>
        <Input
          type="number"
          value={numQuestions}
          onChange={(e) => setNumQuestions(Number(e.target.value))}
          className="w-full p-2 border rounded"
          min="1"
        />
      </div>
      <div className="mb-4">
        <Label className="block mb-1">Number of answers for each</Label>
        <Input
          type="number"
          value={numAnswers}
          onChange={(e) => setNumAnswers(Number(e.target.value))}
          className="w-full p-2 border rounded"
          min="1"
        />
      </div>
      <Button
        onClick={onGenerate}
        className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
      >
        Download Excel Template
      </Button>
    </div>
  );
};

export default ExcelTemplateForm;
