import { z } from "zod";

export const loginSchema = (t: (key: string) => string) =>
  z.object({
    email: z.string().min(1, t("login.emailRequired")).email(t("login.emailInvalid")),
    password: z.string().min(6, t("login.passwordMinLength")),
  });

export type LoginSchema = z.infer<ReturnType<typeof loginSchema>>;
