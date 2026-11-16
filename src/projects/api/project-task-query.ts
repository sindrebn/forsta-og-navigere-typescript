import { z } from "zod";
import { email } from "../../shared/validation.js";

export const projectTaskQuerySchema = z.object({
  assigneeEmail: email.optional(),
});
