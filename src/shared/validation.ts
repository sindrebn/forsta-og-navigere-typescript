import { z } from "zod";

export const title = z.string().trim().min(1).max(200);
export const description = z.string().max(5000).nullable();
export const email = z.email().max(254);
export const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsedDate = new Date(value);
    return (
      !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === value &&
      value >= "0001-01-01"
    );
  }, "Invalid date")
  .nullable();
export const id = z.uuid().transform((value) => value.toLowerCase());
