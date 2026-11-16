import { Router } from "express";
import { TaskService } from "../task.service.js";
import { createTaskRequestSchema } from "./create-task.request.js";
import { updateTaskRequestSchema } from "./update-task.request.js";
import { taskQuerySchema } from "./task-query.js";
import { id } from "../../shared/validation.js";

export function taskRoutes(tasks: TaskService): Router {
  const router = Router();

  router.get("/", (req, res) => {
    const criteria = taskQuerySchema.parse(req.query);
    res.json(tasks.list(criteria));
  });

  router.get("/:id", (req, res) => {
    const taskId = id.parse(req.params.id);
    res.json(tasks.get(taskId));
  });

  router.post("/", (req, res) => {
    const input = createTaskRequestSchema.parse(req.body);
    res.status(201).json(tasks.create(input));
  });

  router.patch("/:id", (req, res) => {
    const taskId = id.parse(req.params.id);
    const patch = updateTaskRequestSchema.parse(req.body);
    res.json(tasks.update(taskId, patch));
  });

  router.post("/:id/complete", (req, res) => {
    const taskId = id.parse(req.params.id);
    res.json(tasks.complete(taskId));
  });

  return router;
}
