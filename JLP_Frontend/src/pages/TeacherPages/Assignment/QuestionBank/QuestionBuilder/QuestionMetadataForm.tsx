import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../../../../../components/ui/select";

interface ExamMetadataFormProps {
  typeOfQuestion: string;
  level: string;
  setTypeOfQuestion: (typeOfQuestion: string) => void;
  setLevel: (level: string) => void;
}

const levels : string[]= ["N1", "N2", "N3", "N4", "N5"];

const ExamMetadataForm: React.FC<ExamMetadataFormProps> = ({
  typeOfQuestion,
  level,
  setTypeOfQuestion,
  setLevel,
}) => {
  return (
    <div className="grid grid-cols-2 gap-4 mb-4">
      <div>
        <label className="font-bold block mb-2">Type of Question</label>
        <Select onValueChange={setTypeOfQuestion} value={typeOfQuestion}>
          <SelectTrigger className="w-full">
            {typeOfQuestion || "Choose type of question"}
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Vocabulary">Vocabulary</SelectItem>
            <SelectItem value="Grammar">Grammar</SelectItem>
            <SelectItem value="Listening">Listening</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="font-bold block mb-2">Level</label>
        <Select onValueChange={setLevel} value={level}>
          <SelectTrigger className="w-full">
            {level || "Choose level"}
          </SelectTrigger>
          <SelectContent>
            {levels.map((level) => (
            <SelectItem key={level} value={level}>{level}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default ExamMetadataForm;