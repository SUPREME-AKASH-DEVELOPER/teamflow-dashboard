import { useSyncExternalStore } from "react";
import type { Paper, Priority, Project, Role, State, Status, Task, User } from "./types";
import { PAPERS } from "./types";
import { addDays, mayChange, place, roleIn } from "./rules";

/** Set VITE_API_URL to use the Express backend. Without it, everything lives in this browser. */
export const API = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";
export const LOCAL = !API;

const KEY = "teamflow";
const TOKEN = "teamflow_token";
const empty: State = { me: null, people: [], projects: [], tasks: [] };
const id = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();

export function example(): State {
  const people: User[] = [{ id: "you", name: "You" }, { id: "meera", name: "Meera" }, { id: "dev", name: "Dev" }, { id: "sana", name: "Sana" }];
  const t = (n: number, projectId: string, title: string, status: Status, priority: Priority, assigneeId: string | null, due: number | null, description = ""): Task => ({
    id: `t${n}`, projectId, title, description, status, priority, assigneeId, dueDate: due === null ? null : addDays(due), order: n, createdAt: new Date(Date.now() - (30 - n) * 36e5).toISOString(), doneAt: status === "done" ? new Date(Date.now() - n * 72e5).toISOString() : null,
  });
  return {
    me: "you",
    people,
    projects: [
      { id: "site", name: "New website", description: "An example project. Change anything, or delete it and start your own.", color: "purple", ownerId: "you", createdAt: now(), members: [{ userId: "you", role: "admin" }, { userId: "meera", role: "admin" }, { userId: "dev", role: "member" }, { userId: "sana", role: "member" }] },
      { id: "shop", name: "Diwali stall", description: "Two evenings, one table, a lot of boxes.", color: "rose", ownerId: "meera", createdAt: now(), members: [{ userId: "meera", role: "admin" }, { userId: "you", role: "member" }] },
    ],
    tasks: [
      t(1, "site", "Write the home page", "todo", "high", "you", 0, "Say what we do in one line. Then show it."),
      t(2, "site", "Photos of the team", "todo", "medium", "sana", 4),
      t(3, "site", "Pick a font we can agree on", "todo", "low", null, null),
      t(4, "site", "Booking form", "in_progress", "high", "dev", -1, "Name, phone, date. Nothing else."),
      t(5, "site", "Check it on an old phone", "in_progress", "medium", "you", 2),
      t(6, "site", "Buy the domain", "done", "medium", "meera", null),
      t(7, "site", "Sketch the pages", "done", "low", "you", null),
      t(8, "shop", "Order fairy lights", "todo", "medium", "you", 1),
      t(9, "shop", "Price list", "in_progress", "high", "meera", 3),
      t(10, "shop", "Book the table", "done", "high", "meera", null),
    ],
  };
}

function load(): State {
  if (!LOCAL) return empty;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved?.projects && saved?.tasks && saved?.people) return saved;
  } catch { /* unreadable: start again */ }
  return example();
}

let state: State = load();
const listeners = new Set<() => void>();
function set(next: State) {
  state = next;
  if (LOCAL) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage is full or blocked */ }
  listeners.forEach((l) => l());
}
const sub = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));
const server = LOCAL ? state : empty;
export const useStore = () => useSyncExternalStore(sub, () => state, () => server);

/* ---------- Messages at the bottom of the screen ---------- */
export interface Note { text: string; undo?: () => void; key: number }
let note: Note | null = null;
const noteListeners = new Set<() => void>();
export function say(text: string, undo?: () => void) {
  note = { text, undo, key: Date.now() };
  noteListeners.forEach((l) => l());
}
export const hush = () => { note = null; noteListeners.forEach((l) => l()); };
export const useNote = () => useSyncExternalStore((l) => (noteListeners.add(l), () => void noteListeners.delete(l)), () => note, () => null);

/* ---------- The server, when there is one ---------- */
const token = () => { try { return localStorage.getItem(TOKEN); } catch { return null; } };
export const hasSession = () => LOCAL || !!token();

async function call<T = Record<string, unknown>>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(API + path, { method, headers: { "Content-Type": "application/json", ...(token() ? { Authorization: `Bearer ${token()}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) }).catch(() => {
    throw new Error("The server didn't answer. Check your connection and try again.");
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.message ?? json?.error ?? "That didn't work. Try again.");
  return (json?.data ?? json) as T;
}
/* eslint-disable @typescript-eslint/no-explicit-any */
const uid = (u: any) => String(u?._id ?? u?.id ?? u ?? "");
const toUser = (u: any): User => ({ id: uid(u), name: u?.name ?? "Someone", email: u?.email });
/** The server stores a hex colour; the screen uses paper names. */
const HEX: Record<Paper, string> = { purple: "#5a209f", rose: "#96305a", beige: "#dfd0b7", tan: "#b99f78", pink: "#df9fb5", grey: "#4b4751" };
const paperFor = (s: string): Paper => PAPERS[[...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0) % PAPERS.length];
const toProject = (p: any): Project => ({ id: uid(p), name: p.name, description: p.description ?? "", color: PAPERS.find((c) => HEX[c] === p.color) ?? paperFor(uid(p)), ownerId: uid(p.owner), createdAt: p.createdAt ?? now(), members: (p.members ?? []).map((m: any) => ({ userId: uid(m.user), role: m.role })) });
const toTask = (t: any): Task => ({ id: uid(t), projectId: uid(t.project), title: t.title, description: t.description ?? "", assigneeId: t.assignee ? uid(t.assignee) : null, status: t.status, priority: t.priority, dueDate: t.dueDate ?? null, order: t.order ?? 0, createdAt: t.createdAt ?? now(), doneAt: t.status === "done" ? (t.updatedAt ?? null) : null });
const peopleIn = (raw: any[]) => raw.flatMap((p) => [p.owner, ...(p.members ?? []).map((m: any) => m.user)]).filter((u) => u?.name).map(toUser);
const merge = (a: User[], b: User[]) => [...new Map([...a, ...b].map((u) => [u.id, u])).values()];

export async function refresh() {
  if (LOCAL) return;
  const { user } = await call<any>("GET", "/auth/me");
  const { projects } = await call<any>("GET", "/projects");
  const tasks = (await Promise.all(projects.map((p: any) => call<any>("GET", `/tasks?project=${uid(p)}`)))).flatMap((r: any) => r.tasks);
  set({ me: uid(user), people: merge([toUser(user)], peopleIn(projects)), projects: projects.map(toProject), tasks: tasks.map(toTask) });
}
export async function enter(mode: "login" | "signup", form: { name: string; email: string; password: string }) {
  const { token: t } = await call<any>("POST", `/auth/${mode}`, mode === "login" ? { email: form.email, password: form.password } : form);
  localStorage.setItem(TOKEN, t);
  await refresh();
}
export function leave() {
  localStorage.removeItem(TOKEN);
  set(empty);
}

/** Changes the screen first, then tells the server. If the server says no, the change is taken back. */
async function change(next: State, send: () => Promise<unknown>) {
  const before = state;
  set(next);
  if (LOCAL) return;
  try { await send(); } catch (e) { set(before); say((e as Error).message); }
}
const toServer = (t: Partial<Task>) => {
  const { assigneeId, projectId, dueDate, ...rest } = t;
  return { ...rest, ...(projectId ? { project: projectId } : {}), ...(assigneeId !== undefined ? { assignee: assigneeId } : {}), ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate.slice(0, 10) + "T12:00:00Z").toISOString() : null } : {}) };
};

/* ---------- Everything the screens can do ---------- */
const role = (projectId: string) => roleIn(state.projects.find((p) => p.id === projectId), state.me);
export const act = {
  viewAs(userId: string) { set({ ...state, me: userId }); },
  startOver() { set(example()); say("Back to the example."); },

  async addProject(name: string, description: string, color: Paper): Promise<string | null> {
    if (LOCAL) {
      const p: Project = { id: id(), name, description, color, ownerId: state.me!, createdAt: now(), members: [{ userId: state.me!, role: "admin" }] };
      set({ ...state, projects: [p, ...state.projects] });
      return p.id;
    }
    try {
      const { project } = await call<any>("POST", "/projects", { name, description, color: HEX[color] });
      const p = toProject(project);
      set({ ...state, projects: [p, ...state.projects] });
      return p.id;
    } catch (e) { say((e as Error).message); return null; }
  },
  removeProject(projectId: string) {
    if (role(projectId) !== "admin") return;
    return change({ ...state, projects: state.projects.filter((p) => p.id !== projectId), tasks: state.tasks.filter((t) => t.projectId !== projectId) }, () => call("DELETE", `/projects/${projectId}`));
  },
  async addMember(projectId: string, who: string, as: Role) {
    if (role(projectId) !== "admin") return "Only admins can add people.";
    const project = state.projects.find((p) => p.id === projectId)!;
    if (LOCAL) {
      const known = state.people.find((u) => u.name.toLowerCase() === who.toLowerCase());
      if (known && project.members.some((m) => m.userId === known.id)) return `${known.name} is already on this project.`;
      const u = known ?? { id: id(), name: who };
      set({ ...state, people: merge(state.people, [u]), projects: state.projects.map((p) => (p.id === projectId ? { ...p, members: [...p.members, { userId: u.id, role: as }] } : p)) });
      return null;
    }
    try {
      const { project: raw } = await call<any>("POST", `/projects/${projectId}/members`, { email: who, role: as });
      set({ ...state, people: merge(state.people, peopleIn([raw])), projects: state.projects.map((p) => (p.id === projectId ? toProject(raw) : p)) });
      return null;
    } catch (e) { return (e as Error).message; }
  },
  setRole(projectId: string, userId: string, r: Role) {
    if (role(projectId) !== "admin") return;
    return change({ ...state, projects: state.projects.map((p) => (p.id === projectId ? { ...p, members: p.members.map((m) => (m.userId === userId ? { ...m, role: r } : m)) } : p)) }, () => call("PATCH", `/projects/${projectId}/members/${userId}`, { role: r }));
  },
  removeMember(projectId: string, userId: string) {
    if (role(projectId) !== "admin") return;
    return change({ ...state, projects: state.projects.map((p) => (p.id === projectId ? { ...p, members: p.members.filter((m) => m.userId !== userId) } : p)), tasks: state.tasks.map((t) => (t.projectId === projectId && t.assigneeId === userId ? { ...t, assigneeId: null } : t)) }, () => call("DELETE", `/projects/${projectId}/members/${userId}`));
  },

  async addTask(input: Pick<Task, "projectId" | "title" | "description" | "status" | "priority" | "assigneeId" | "dueDate">) {
    const order = state.tasks.filter((t) => t.projectId === input.projectId && t.status === input.status).length;
    if (LOCAL) return set({ ...state, tasks: [...state.tasks, { ...input, id: id(), order, createdAt: now(), doneAt: input.status === "done" ? now() : null }] });
    try {
      const { task } = await call<any>("POST", "/tasks", toServer(input));
      set({ ...state, tasks: [...state.tasks, toTask(task)] });
    } catch (e) { say((e as Error).message); }
  },
  editTask(taskId: string, patch: Partial<Task>) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t || !mayChange(role(t.projectId), Object.keys(patch))) return say("Only admins can change that.");
    const { status, ...rest } = patch;
    let tasks = state.tasks.map((x) => (x.id === taskId ? { ...x, ...rest } : x));
    if (status && status !== t.status) tasks = place(tasks, taskId, status, 0);
    return change({ ...state, tasks }, () => call("PATCH", `/tasks/${taskId}`, toServer(patch)));
  },
  move(taskId: string, status: Status, index: number) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t || !mayChange(role(t.projectId), ["status"])) return;
    return change({ ...state, tasks: place(state.tasks, taskId, status, index) }, () => call("PATCH", `/tasks/${taskId}`, { status, order: index }));
  },
  removeTask(taskId: string) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t || role(t.projectId) !== "admin") return;
    const tasks = state.tasks.filter((x) => x.id !== taskId);
    if (LOCAL) {
      set({ ...state, tasks });
      return say(`Deleted “${t.title}”.`, () => set({ ...state, tasks: [...state.tasks, t] }));
    }
    return change({ ...state, tasks }, () => call("DELETE", `/tasks/${taskId}`));
  },
};
