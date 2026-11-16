import request from "supertest";
import { createApp } from "../../src/app.js";
import type { Project } from "../../src/projects/project.js";
import type { Task } from "../../src/tasks/task.js";

export function createTestClient() {
  const api = request(createApp());

  async function createProject(name = "Office renovation"): Promise<Project> {
    const response = await api.post("/projects").send({ name }).expect(201);
    return response.body as Project;
  }

  async function createTask(
    projectId: string,
    title = "Review contract",
    assigneeEmail = "ada@example.com",
    description: string | null = null,
  ): Promise<Task> {
    const response = await api
      .post("/tasks")
      .send({
        projectId,
        title,
        description,
        assigneeEmail,
        dueDate: "2027-02-01",
      })
      .expect(201);
    return response.body as Task;
  }

  async function completeTask(id: string): Promise<Task> {
    const response = await api.post(`/tasks/${id}/complete`).expect(200);
    return response.body as Task;
  }

  async function readTask(id: string): Promise<Task> {
    const response = await api.get(`/tasks/${id}`).expect(200);
    return response.body as Task;
  }

  async function taskIds(path: string): Promise<string[]> {
    const response = await api.get(path).expect(200);
    return (response.body as Task[]).map((task) => task.id).sort();
  }

  return { api, createProject, createTask, completeTask, readTask, taskIds };
}
