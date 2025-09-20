import { formatDate } from "date-fns";

export function cn(...classes: (string | undefined | false)[]) {
    return classes.filter(Boolean).join(" ");
}

export const getFormattedDate = (date: string) => {
  return formatDate(new Date(date), "dd/MM/yyyy");
}
