import { z } from "zod";
import { title, description, email, date } from "../../shared/validation.js";

export const updateTaskRequestSchema = z
  .object({
    title: title.optional(),
    description: description.optional(),
    assigneeEmail: email.nullable().optional(),
    dueDate: date.optional(),
  })
  .strict();

export type UpdateTaskRequest = z.infer<typeof updateTaskRequestSchema>;
