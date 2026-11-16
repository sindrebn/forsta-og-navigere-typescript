export interface Task {
  id: string;
  title: string;
  description: string | null;
  projectId: string;
  assigneeEmail: string | null;
  dueDate: string | null;
  status: "TODO" | "COMPLETED";
}

export interface TaskCriteria {
  projectId?: string;
  assigneeEmail?: string;
}
