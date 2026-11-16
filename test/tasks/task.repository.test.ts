import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { Task } from "../../src/tasks/task.js";
import { TaskRepository } from "../../src/tasks/task.repository.js";

function createFixture() {
  const repository = new TaskRepository();
  const renovationId = randomUUID();
  const gardenId = randomUUID();
  const contract: Task = {
    id: randomUUID(),
    title: "Review contract",
    description: null,
    projectId: renovationId,
    assigneeEmail: "ada@example.com",
    dueDate: "2027-02-01",
    status: "TODO",
  };
  const paint: Task = {
    ...contract,
    id: randomUUID(),
    title: "Order paint",
    assigneeEmail: "bo@example.com",
  };
  const plants: Task = {
    ...contract,
    id: randomUUID(),
    title: "Choose plants",
    projectId: gardenId,
  };
  const completed: Task = {
    ...contract,
    id: randomUUID(),
    title: "Measure kitchen",
    status: "COMPLETED",
  };
  for (const task of [contract, paint, plants, completed]) {
    repository.save(task);
  }
  return { repository, renovationId, contract, paint, plants, completed };
}

test("search without criteria returns open tasks across projects", () => {
  const { repository, contract, paint, plants } = createFixture();

  const result = repository.search({});

  assert.deepEqual(new Set(result), new Set([contract, paint, plants]));
});

test("project filter excludes other projects and completed tasks", () => {
  const { repository, renovationId, contract, paint } = createFixture();

  const result = repository.search({ projectId: renovationId });

  assert.deepEqual(new Set(result), new Set([contract, paint]));
});

test("assignee filter returns open tasks across projects", () => {
  const { repository, contract, plants } = createFixture();

  const result = repository.search({ assigneeEmail: "ada@example.com" });

  assert.deepEqual(new Set(result), new Set([contract, plants]));
});

test("project and assignee filters are combined and hide completed tasks", () => {
  const { repository, renovationId, contract } = createFixture();

  const result = repository.search({
    projectId: renovationId,
    assigneeEmail: "ada@example.com",
  });

  assert.deepEqual(result, [contract]);
});

test("individual lookup finds completed task", () => {
  const { repository, completed } = createFixture();

  const result = repository.find(completed.id);

  assert.deepEqual(result, completed);
});

test("individual lookup returns a copy", () => {
  const { repository, contract } = createFixture();

  const result = repository.find(contract.id);
  assert.ok(result);
  result.title = "Changed outside repository";

  assert.deepEqual(repository.find(contract.id), contract);
});
