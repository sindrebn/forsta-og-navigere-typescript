import { z } from "zod";
import {
  title,
  description,
  email,
  date,
  id,
} from "../../shared/validation.js";

export const createTaskRequestSchema = z
  .object({
    title,
    description: description.default(null),
    projectId: id,
    assigneeEmail: email.nullable().default(null),
    dueDate: date.default(null),
  })
  .strict();

export type CreateTaskRequest = z.infer<typeof createTaskRequestSchema>;
