import { Router } from "express";
import { ProjectService } from "../project.service.js";
import { TaskService } from "../../tasks/task.service.js";
import { createProjectRequestSchema } from "./create-project.request.js";
import { projectTaskQuerySchema } from "./project-task-query.js";
import { id } from "../../shared/validation.js";

export function projectRoutes(
  projects: ProjectService,
  tasks: TaskService,
): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    res.json(projects.list());
  });

  router.post("/", (req, res) => {
    const input = createProjectRequestSchema.parse(req.body);
    res.status(201).json(projects.create(input));
  });

  router.get("/:id/tasks", (req, res) => {
    const projectId = id.parse(req.params.id);
    const query = projectTaskQuerySchema.parse(req.query);
    const criteria = {
      projectId,
      assigneeEmail: query.assigneeEmail,
    };

    res.json(tasks.list(criteria));
  });

  return router;
}
