import { useState } from "react";
import { Dialog } from "./ui";
import { act, useStore } from "./store";
import { roleIn } from "./rules";
import { STATUSES, type Priority, type Status, type Task } from "./types";

/** Adds a card, or edits one. Members get the same form with only the status open to them. */
export default function TaskDialog({ task, projectId, status = "todo", onClose }: { task?: Task; projectId: string; status?: Status; onClose: () => void }) {
  const { me, people, projects } = useStore();
  const project = projects.find((p) => p.id === projectId)!;
  const admin = roleIn(project, me) === "admin";
  const locked = !!task && !admin;
  const [f, set] = useState({ title: task?.title ?? "", description: task?.description ?? "", status: task?.status ?? status, priority: task?.priority ?? ("medium" as Priority), assigneeId: task?.assigneeId ?? "", dueDate: task?.dueDate?.slice(0, 10) ?? "" });
  const [error, setError] = useState("");
  const on = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set({ ...f, [k]: e.target.value });
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) { if (f.status !== task.status) act.editTask(task.id, { status: f.status }); return onClose(); }
    const title = f.title.trim();
    if (!title) return setError("Give the card a title.");
    const body = { title, description: f.description.trim(), status: f.status, priority: f.priority, dueDate: f.dueDate || null, assigneeId: f.assigneeId || null };
    if (task) act.editTask(task.id, body);
    else act.addTask({ projectId, ...body });
    onClose();
  };
  return (
    <Dialog title={task ? (locked ? task.title : "Edit card") : "New card"} onClose={onClose}>
      <form onSubmit={save} noValidate className="grid gap-5">
        {locked ? (
          <p className="text-lg text-soft">{task.description || "No details."}</p>
        ) : (
          <>
            <div>
              <label className="label" htmlFor="t">Title</label>
              <input id="t" autoFocus maxLength={140} value={f.title} onChange={(e) => { on("title")(e); setError(""); }} aria-invalid={!!error} aria-describedby={error ? "te" : undefined} className="field" />
              {error && <p id="te" role="alert" className="mt-1.5 font-semibold text-[#8f1c48]">{error}</p>}
            </div>
            <div><label className="label" htmlFor="d">Details</label><textarea id="d" rows={3} maxLength={2000} value={f.description} onChange={on("description")} className="field resize-y" /></div>
          </>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="s">Where it is</label><select id="s" value={f.status} onChange={on("status")} className="field">{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
          {!locked && (
            <>
              <div><label className="label" htmlFor="p">Priority</label><select id="p" value={f.priority} onChange={on("priority")} className="field"><option value="high">Urgent</option><option value="medium">Normal</option><option value="low">Can wait</option></select></div>
              <div>
                <label className="label" htmlFor="a">Who</label>
                <select id="a" value={f.assigneeId} onChange={on("assigneeId")} disabled={!admin} className="field disabled:opacity-60"><option value="">Nobody yet</option>{project.members.map((m) => people.find((p) => p.id === m.userId)).filter(Boolean).map((p) => <option key={p!.id} value={p!.id}>{p!.name}</option>)}</select>
                {!admin && <p className="mt-1.5 text-soft">Only admins can hand out cards.</p>}
              </div>
              <div><label className="label" htmlFor="u">Due</label><input id="u" type="date" value={f.dueDate} onChange={on("dueDate")} className="field" /></div>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button className="btn">{task ? "Save" : "Add card"}</button>
          {task && admin && <button type="button" className="link !text-[#8f1c48]" onClick={() => { act.removeTask(task.id); onClose(); }}>Delete card</button>}
        </div>
      </form>
    </Dialog>
  );
}
