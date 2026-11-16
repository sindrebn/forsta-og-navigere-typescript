import { z } from "zod";
import { title, description } from "../../shared/validation.js";

export const createProjectRequestSchema = z
  .object({ name: title, description: description.default(null) })
  .strict();

export type CreateProjectRequest = z.infer<typeof createProjectRequestSchema>;
