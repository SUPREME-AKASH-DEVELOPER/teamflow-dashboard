import type { Project, Role, Status, Task } from "./types";

export const roleIn = (p: Project | undefined, userId: string | null): Role | null =>
  !p || !userId ? null : p.ownerId === userId ? "admin" : (p.members.find((m) => m.userId === userId)?.role ?? null);

/** The same rule the server applies: members move cards, admins change everything. */
export const mayChange = (role: Role | null, fields: string[]) => role === "admin" || (role === "member" && fields.every((f) => f === "status" || f === "order"));

/** Local calendar day as YYYY-MM-DD, so "due today" follows the reader's clock. */
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (n: number, from = new Date()) => day(new Date(from.getFullYear(), from.getMonth(), from.getDate() + n));
export const isLate = (t: Task, today = day()) => t.status !== "done" && !!t.dueDate && t.dueDate.slice(0, 10) < today;

export function dueText(due: string, today = day()) {
  const d = due.slice(0, 10);
  const gap = Math.round((Date.parse(d) - Date.parse(today)) / 864e5);
  if (gap === 0) return "Today";
  if (gap === 1) return "Tomorrow";
  if (gap === -1) return "Yesterday";
  if (gap < 0 && gap > -7) return `${-gap} days late`;
  return new Date(d + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

/** Moves a card to a place in a column and renumbers both columns it touched. */
export function place(tasks: Task[], id: string, status: Status, index: number): Task[] {
  const card = tasks.find((t) => t.id === id);
  if (!card) return tasks;
  const column = tasks.filter((t) => t.projectId === card.projectId && t.status === status && t.id !== id).sort((a, b) => a.order - b.order);
  const at = Math.max(0, Math.min(index, column.length));
  const doneAt = status === "done" ? (card.status === "done" ? card.doneAt : new Date().toISOString()) : null;
  column.splice(at, 0, { ...card, status, doneAt });
  const order = new Map(column.map((t, i) => [t.id, i]));
  return tasks.map((t) => (t.id === id ? { ...column[at], order: at } : order.has(t.id) ? { ...t, order: order.get(t.id)! } : t));
}
