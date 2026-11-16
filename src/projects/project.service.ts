import { randomUUID } from "node:crypto";
import type { Project } from "./project.js";
import { ProjectRepository } from "./project.repository.js";
import { NotFound } from "../shared/not-found.js";
import type { CreateProjectRequest } from "./api/create-project.request.js";

export class ProjectService {
  constructor(private readonly repository: ProjectRepository) {}

  list(): Project[] {
    return this.repository.all();
  }

  get(id: string): Project {
    const project = this.repository.find(id);
    if (!project) throw new NotFound("Project not found");
    return project;
  }

  create(input: CreateProjectRequest): Project {
    return this.repository.save({ id: randomUUID(), ...input });
  }
}
