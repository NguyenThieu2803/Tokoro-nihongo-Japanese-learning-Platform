import { z } from "zod";

const ExportSchema = z.object({
  typeOfQuestion: z.enum(["Vocabulary", "Grammar", "Listening"], {
    message: "Invalid type of question",
  }),
  numQuestions: z
    .number()
    .min(1, "Quantity of questions must be greater than 0")
    .max(100, "Quantity of questions must be less than 100"),
  numAnswers: z
    .number()
      .min(1, "Quantity of answers must be greater than 0")
    .max(10, "Quantity of answers must be less than 10"),
  level: z.enum(["N1", "N2", "N3", "N4", "N5"], {
    message: "Invalid level",
  }),
});

export default ExportSchema;
