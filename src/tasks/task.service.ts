import { randomUUID } from "node:crypto";
import type { Task, TaskCriteria } from "./task.js";
import { TaskRepository } from "./task.repository.js";
import { NotFound } from "../shared/not-found.js";
import { ProjectService } from "../projects/project.service.js";
import type { CreateTaskRequest } from "./api/create-task.request.js";
import type { UpdateTaskRequest } from "./api/update-task.request.js";

export class TaskService {
  constructor(
    private readonly repository: TaskRepository,
    private readonly projects: ProjectService,
  ) {}

  list(criteria: TaskCriteria): Task[] {
    if (criteria.projectId) this.projects.get(criteria.projectId);
    return this.repository.search(criteria);
  }

  get(id: string): Task {
    const task = this.repository.find(id);
    if (!task) throw new NotFound("Task not found");
    return task;
  }

  create(input: CreateTaskRequest): Task {
    this.projects.get(input.projectId);
    return this.repository.save({ ...input, id: randomUUID(), status: "TODO" });
  }

  update(id: string, input: UpdateTaskRequest): Task {
    return this.repository.save({ ...this.get(id), ...input });
  }

  complete(id: string): Task {
    return this.repository.save({ ...this.get(id), status: "COMPLETED" });
  }
}
