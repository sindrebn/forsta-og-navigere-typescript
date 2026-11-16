import type { Task, TaskCriteria } from "./task.js";

export class TaskRepository {
  private readonly tasks = new Map<string, Task>();
  find(id: string): Task | undefined {
    const task = this.tasks.get(id);
    return task && { ...task };
  }
  save(task: Task): Task {
    this.tasks.set(task.id, { ...task });
    return { ...task };
  }
  search(criteria: TaskCriteria): Task[] {
    return [...this.tasks.values()]
      .filter((t) => t.status === "TODO")
      .filter((t) => !criteria.projectId || t.projectId === criteria.projectId)
      .filter(
        (t) =>
          !criteria.assigneeEmail || t.assigneeEmail === criteria.assigneeEmail,
      )
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((t) => ({ ...t }));
  }
}
