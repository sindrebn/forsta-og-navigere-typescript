import { test } from "node:test";
import assert from "node:assert/strict";
import { ProjectRepository } from "../../src/projects/project.repository.js";

test("saving a project stores a copy", () => {
  const repository = new ProjectRepository();
  const project = {
    id: "office",
    name: "Office renovation",
    description: null,
  };

  const saved = repository.save(project);
  project.name = "Changed input";
  saved.name = "Changed result";

  assert.equal(repository.find("office")?.name, "Office renovation");
});

test("finding a project returns a copy", () => {
  const repository = new ProjectRepository();
  repository.save({
    id: "office",
    name: "Office renovation",
    description: null,
  });

  const project = repository.find("office");
  assert.ok(project);
  project.name = "Changed result";

  assert.equal(repository.find("office")?.name, "Office renovation");
});

test("listing projects returns copies ordered by id", () => {
  const repository = new ProjectRepository();
  repository.save({
    id: "office",
    name: "Office renovation",
    description: null,
  });
  repository.save({ id: "garden", name: "Garden", description: null });

  const projects = repository.all();
  assert.deepEqual(
    projects.map((project) => project.id),
    ["garden", "office"],
  );
  projects[0].name = "Changed result";

  assert.equal(repository.find("garden")?.name, "Garden");
});
