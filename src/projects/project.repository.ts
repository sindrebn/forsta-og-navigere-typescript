import type { Project } from "./project.js";

export class ProjectRepository {
  private readonly projects = new Map<string, Project>();

  all(): Project[] {
    return [...this.projects.values()]
      .sort((first, second) => first.id.localeCompare(second.id))
      .map((project) => ({ ...project }));
  }

  find(id: string): Project | undefined {
    const project = this.projects.get(id);
    return project && { ...project };
  }

  save(project: Project): Project {
    this.projects.set(project.id, { ...project });
    return { ...project };
  }
}
