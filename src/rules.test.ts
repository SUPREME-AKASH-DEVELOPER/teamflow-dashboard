import { describe, expect, it } from "vitest";
import { dueText, isLate, mayChange, place, roleIn } from "./rules";
import { example } from "./store";

describe("roles", () => {
  const [site, shop] = example().projects;
  it("finds the role in each project", () => {
    expect(roleIn(site, "you")).toBe("admin");
    expect(roleIn(shop, "you")).toBe("member");
    expect(roleIn(shop, "dev")).toBeNull();
  });
  it("lets members move cards and nothing else", () => {
    expect(mayChange("member", ["status"])).toBe(true);
    expect(mayChange("member", ["status", "title"])).toBe(false);
    expect(mayChange("admin", ["title", "assigneeId"])).toBe(true);
    expect(mayChange(null, ["status"])).toBe(false);
  });
});

describe("cards", () => {
  const { tasks } = example();
  const titles = (s: string, list = tasks) => list.filter((t) => t.projectId === "site" && t.status === s).sort((a, b) => a.order - b.order).map((t) => t.id);
  it("lands where it was dropped and keeps the rest in order", () => {
    const next = place(tasks, "t1", "in_progress", 1);
    expect(titles("in_progress", next)).toEqual(["t4", "t1", "t5"]);
    expect(titles("todo", next)).toEqual(["t2", "t3"]);
  });
  it("remembers when it was finished, and forgets if it comes back", () => {
    const done = place(tasks, "t1", "done", 0);
    expect(done.find((t) => t.id === "t1")!.doneAt).toBeTruthy();
    expect(place(done, "t1", "todo", 0).find((t) => t.id === "t1")!.doneAt).toBeNull();
  });
  it("counts days on the reader's calendar", () => {
    expect(dueText("2026-03-01", "2026-02-28")).toBe("Tomorrow");
    expect(dueText("2026-02-26", "2026-02-28")).toBe("2 days late");
    expect(isLate({ ...tasks[0], dueDate: "2026-02-28" }, "2026-02-28")).toBe(false);
    expect(isLate({ ...tasks[0], dueDate: "2026-02-27" }, "2026-02-28")).toBe(true);
  });
});
