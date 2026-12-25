export type Role = "admin" | "member";
export type Priority = "low" | "medium" | "high";
export type Status = "todo" | "in_progress" | "done";
export type Paper = "purple" | "rose" | "beige" | "tan" | "pink" | "grey";

export interface User { id: string; name: string; email?: string }
export interface Member { userId: string; role: Role }
export interface Project { id: string; name: string; description: string; color: Paper; ownerId: string; members: Member[]; createdAt: string }
export interface Task { id: string; projectId: string; title: string; description: string; assigneeId: string | null; status: Status; priority: Priority; dueDate: string | null; order: number; createdAt: string; doneAt?: string | null }
export interface State { me: string | null; people: User[]; projects: Project[]; tasks: Task[] }

export const STATUSES: { id: Status; name: string }[] = [
  { id: "todo", name: "To do" },
  { id: "in_progress", name: "Doing" },
  { id: "done", name: "Done" },
];
export const PAPERS: Paper[] = ["purple", "rose", "beige", "tan", "pink", "grey"];
