import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createTestClient } from "../support/api-test-client.js";
import type { Task } from "../../src/tasks/task.js";

async function taskFixture() {
  const client = createTestClient();
  const project = await client.createProject();
  const task = await client.createTask(project.id);
  return { ...client, project, task };
}

test("new application has no tasks", async () => {
  const { api } = createTestClient();
  assert.deepEqual((await api.get("/tasks").expect(200)).body, []);
});

test("created task can be fetched with status TODO", async () => {
  const { project, task, readTask } = await taskFixture();

  const result = await readTask(task.id);

  assert.equal(result.title, "Review contract");
  assert.equal(result.projectId, project.id);
  assert.equal(result.status, "TODO");
});

test("completion changes status and preserves task detail", async () => {
  const { task, completeTask, readTask } = await taskFixture();

  await completeTask(task.id);

  assert.deepEqual(await readTask(task.id), { ...task, status: "COMPLETED" });
});

test("completing a task twice keeps it completed", async () => {
  const { task, completeTask, readTask } = await taskFixture();
  await completeTask(task.id);

  await completeTask(task.id);

  assert.equal((await readTask(task.id)).status, "COMPLETED");
});

test("task list hides completed tasks", async () => {
  const { project, task, createTask, completeTask, taskIds } =
    await taskFixture();
  const completed = await createTask(project.id, "Measure kitchen");
  await completeTask(completed.id);

  assert.deepEqual(await taskIds("/tasks"), [task.id]);
});

test("project filter excludes other projects and completed tasks", async () => {
  const { project, task, createProject, createTask, completeTask, taskIds } =
    await taskFixture();
  const completed = await createTask(project.id, "Measure kitchen");
  await completeTask(completed.id);
  await createTask((await createProject("Garden")).id, "Choose plants");

  assert.deepEqual(await taskIds(`/tasks?projectId=${project.id}`), [task.id]);
});

test("assignee filter finds open tasks across projects", async () => {
  const { project, task, createProject, createTask, completeTask, taskIds } =
    await taskFixture();
  const outside = await createTask(
    (await createProject("Garden")).id,
    "Choose plants",
  );
  await createTask(project.id, "Order paint", "bo@example.com");
  const completed = await createTask(project.id, "Measure kitchen");
  await completeTask(completed.id);

  assert.deepEqual(
    await taskIds("/tasks?assigneeEmail=ada@example.com"),
    [task.id, outside.id].sort(),
  );
});

test("project and assignee filters are combined and hide completed tasks", async () => {
  const { project, task, createProject, createTask, completeTask, taskIds } =
    await taskFixture();
  await createTask(project.id, "Order paint", "bo@example.com");
  await createTask((await createProject("Garden")).id, "Choose plants");
  const completed = await createTask(project.id, "Measure kitchen");
  await completeTask(completed.id);

  assert.deepEqual(
    await taskIds(
      `/tasks?projectId=${project.id}&assigneeEmail=ada@example.com`,
    ),
    [task.id],
  );
});

test("metadata update preserves omitted fields and status", async () => {
  const { api, task, readTask } = await taskFixture();

  await api
    .patch(`/tasks/${task.id}`)
    .send({ title: "Review quote", description: "Check VAT" })
    .expect(200);

  assert.deepEqual(await readTask(task.id), {
    ...task,
    title: "Review quote",
    description: "Check VAT",
  });
});

test("null clears optional metadata", async () => {
  const { api, createProject, createTask, readTask } = createTestClient();
  const task = await createTask(
    (await createProject()).id,
    "Review contract",
    "ada@example.com",
    "Check VAT",
  );

  await api
    .patch(`/tasks/${task.id}`)
    .send({ description: null, assigneeEmail: null, dueDate: null })
    .expect(200);

  assert.deepEqual(await readTask(task.id), {
    ...task,
    description: null,
    assigneeEmail: null,
    dueDate: null,
  });
});

test("status cannot be patched", async () => {
  const { api, task } = await taskFixture();
  await api
    .patch(`/tasks/${task.id}`)
    .send({ status: "COMPLETED" })
    .expect(400);
});

test("blank title returns bad request", async () => {
  const { api, task } = await taskFixture();
  await api.patch(`/tasks/${task.id}`).send({ title: " " }).expect(400);
});

test("invalid assignee email returns bad request", async () => {
  const { api, task } = await taskFixture();
  await api
    .patch(`/tasks/${task.id}`)
    .send({ assigneeEmail: "wrong" })
    .expect(400);
});

test("invalid due date returns bad request", async () => {
  const { api, task } = await taskFixture();
  await api
    .patch(`/tasks/${task.id}`)
    .send({ dueDate: "2027-02-30" })
    .expect(400);
});

test("creating task without project returns bad request", async () => {
  const { api } = createTestClient();
  await api.post("/tasks").send({ title: "Draft" }).expect(400);
});

test("creating task in missing project returns not found", async () => {
  const { api } = createTestClient();
  await api
    .post("/tasks")
    .send({ title: "Draft", projectId: randomUUID() })
    .expect(404);
});

test("fetching missing task returns not found", async () => {
  const { api } = createTestClient();
  await api.get(`/tasks/${randomUUID()}`).expect(404);
});

test("filtering by missing project returns not found", async () => {
  const { api } = createTestClient();
  await api.get(`/tasks?projectId=${randomUUID()}`).expect(404);
});

test("malformed task id returns bad request", async () => {
  const { api } = createTestClient();
  await api.get("/tasks/not-an-id").expect(400);
});

test("invalid assignee filter returns bad request", async () => {
  const { api } = createTestClient();
  await api.get("/tasks?assigneeEmail=invalid").expect(400);
});

test("completing missing task returns not found", async () => {
  const { api } = createTestClient();
  await api.post(`/tasks/${randomUUID()}/complete`).expect(404);
});

test("updating missing task returns not found", async () => {
  const { api } = createTestClient();
  await api.patch(`/tasks/${randomUUID()}`).send({}).expect(404);
});

test("creation cannot override initial status", async () => {
  const { api, project } = await taskFixture();
  await api
    .post("/tasks")
    .send({ title: "Draft", projectId: project.id, status: "COMPLETED" })
    .expect(400);
});

test("uppercase UUID is accepted when creating and filtering tasks", async () => {
  const { api, project, taskIds } = await taskFixture();
  const response = await api
    .post("/tasks")
    .send({ title: "Order paint", projectId: project.id.toUpperCase() })
    .expect(201);
  const created = response.body as Task;

  assert.equal(created.projectId, project.id);
  assert.equal(
    (await taskIds(`/tasks?projectId=${project.id.toUpperCase()}`)).length,
    2,
  );
});

test("task path accepts uppercase UUID", async () => {
  const { task, readTask } = await taskFixture();
  assert.deepEqual(await readTask(task.id.toUpperCase()), task);
});

test("email over 254 characters is rejected in metadata and filters", async () => {
  const { api, task } = await taskFixture();
  const address = "a@" + Array(4).fill("b".repeat(63)).join(".") + ".com";

  await api
    .patch(`/tasks/${task.id}`)
    .send({ assigneeEmail: address })
    .expect(400);
  await api.get("/tasks").query({ assigneeEmail: address }).expect(400);
});
