import { z } from "zod";
import { id, email } from "../../shared/validation.js";

export const taskQuerySchema = z.object({
  projectId: id.optional(),
  assigneeEmail: email.optional(),
});
