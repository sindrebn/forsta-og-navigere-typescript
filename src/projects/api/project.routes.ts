import { Router } from "express";
import { ProjectService } from "../project.service.js";
import { createProjectRequestSchema } from "./create-project.request.js";

export function projectRoutes(projects: ProjectService): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    res.json(projects.list());
  });

  router.post("/", (req, res) => {
    const input = createProjectRequestSchema.parse(req.body);
    res.status(201).json(projects.create(input));
  });

  return router;
}
