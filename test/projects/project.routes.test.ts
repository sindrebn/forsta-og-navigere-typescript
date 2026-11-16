import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createTestClient } from "../support/api-test-client.js";
import type { Project } from "../../src/projects/project.js";

test("new application has no projects", async () => {
  const { api } = createTestClient();
  assert.deepEqual((await api.get("/projects").expect(200)).body, []);
});

test("created project appears in project list", async () => {
  const { api, createProject } = createTestClient();
  const project = await createProject("Office renovation");

  const response = await api.get("/projects").expect(200);

  assert.deepEqual(response.body as Project[], [project]);
  assert.equal(project.name, "Office renovation");
});

test("blank project name returns bad request", async () => {
  const { api } = createTestClient();
  await api.post("/projects").send({ name: " " }).expect(400);
});

test("project task list only contains tasks belonging to that project", async () => {
  const { createProject, createTask, taskIds } = createTestClient();
  const project = await createProject();
  const other = await createProject("Garden");
  const task = await createTask(project.id);
  await createTask(other.id, "Choose plants");

  assert.deepEqual(await taskIds(`/projects/${project.id}/tasks`), [task.id]);
});

test("project task list hides completed tasks", async () => {
  const { createProject, createTask, completeTask, taskIds } =
    createTestClient();
  const project = await createProject();
  const open = await createTask(project.id);
  const completed = await createTask(project.id, "Measure kitchen");
  await completeTask(completed.id);

  assert.deepEqual(await taskIds(`/projects/${project.id}/tasks`), [open.id]);
});

test("project assignee filter hides completed tasks and tasks from other projects", async () => {
  const { createProject, createTask, completeTask, taskIds } =
    createTestClient();
  const project = await createProject();
  const assigned = await createTask(project.id);
  await createTask(project.id, "Order paint", "bo@example.com");
  const completed = await createTask(project.id, "Measure kitchen");
  await completeTask(completed.id);
  await createTask((await createProject("Garden")).id, "Choose plants");

  assert.deepEqual(
    await taskIds(
      `/projects/${project.id}/tasks?assigneeEmail=ada@example.com`,
    ),
    [assigned.id],
  );
});

test("task list for missing project returns not found", async () => {
  const { api } = createTestClient();
  await api.get(`/projects/${randomUUID()}/tasks`).expect(404);
});

test("project path accepts uppercase UUID", async () => {
  const { createProject, createTask, taskIds } = createTestClient();
  const project = await createProject();
  const task = await createTask(project.id);

  assert.deepEqual(
    await taskIds(`/projects/${project.id.toUpperCase()}/tasks`),
    [task.id],
  );
});
