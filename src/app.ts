import express from "express";
import { ProjectRepository } from "./projects/project.repository.js";
import { ProjectService } from "./projects/project.service.js";
import { projectRoutes } from "./projects/api/project.routes.js";
import { errorHandler } from "./shared/error-handler.js";

export function createApp() {
  const projects = new ProjectService(new ProjectRepository());
  const app = express();
  app.use(express.json());
  app.use("/projects", projectRoutes(projects));
  app.use((_req, res) => {
    res.status(404).json({ message: "Route not found" });
  });
  app.use(errorHandler);
  return app;
}
