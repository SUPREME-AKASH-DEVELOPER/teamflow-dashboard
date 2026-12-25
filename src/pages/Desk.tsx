import { useState } from "react";
import { Link } from "react-router-dom";
import { act, useStore } from "../store";
import { isLate } from "../rules";
import { Card, Face, paperOf } from "../Card";
import { fly } from "../fly";
import type { Task } from "../types";
import TaskDialog from "../TaskDialog";
import { Strip } from "./Home";

export default function Desk() {
  const { me, people, projects, tasks } = useStore();
  const [open, setOpen] = useState<Task | null>(null);
  const mine = projects.filter((p) => p.ownerId === me || p.members.some((m) => m.userId === me));
  const ids = new Set(mine.map((p) => p.id));
  const all = tasks.filter((t) => ids.has(t.projectId));
  const late = all.filter((t) => isLate(t)).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!));
  const yours = all.filter((t) => t.assigneeId === me && t.status !== "done" && !isLate(t)).sort((a, b) => (a.dueDate ?? "9").localeCompare(b.dueDate ?? "9"));
  const done = all.filter((t) => t.status === "done" && t.doneAt).sort((a, b) => b.doneAt!.localeCompare(a.doneAt!)).slice(0, 5);
  const name = (id: string | null) => people.find((p) => p.id === id);
  const load = people.map((p) => ({ p, open: all.filter((t) => t.assigneeId === p.id && t.status !== "done") })).filter((x) => x.open.length).sort((a, b) => b.open.length - a.open.length);
  const card = (t: Task) => (
    <li key={t.id}>
      <Card task={t} person={name(t.assigneeId)} onOpen={() => setOpen(t)} onDone={(e) => { fly(e.currentTarget.closest("[data-card]")!.getBoundingClientRect(), paperOf[t.priority]); act.move(t.id, "done", 0); }} />
      <Link to={`/app/projects/${t.projectId}`} className="inline-flex min-h-11 items-center pl-1 text-soft underline-offset-4 hover:text-ink hover:underline">{projects.find((p) => p.id === t.projectId)?.name}</Link>
    </li>
  );
  if (!mine.length)
    return (
      <div className="py-16 text-center">
        <h1 className="text-4xl sm:text-6xl">A clear desk</h1>
        <p className="mx-auto mt-4 max-w-[40ch] text-lg text-soft">{name(me)?.name === "You" ? "You are" : `${name(me)?.name} is`} not on any project yet.</p>
        <Link to="/app/projects?new" className="btn mt-7">Start a project</Link>
      </div>
    );
  const count = late.length + yours.length;
  return (
    <>
      <h1 className="text-[clamp(2.4rem,6vw,4.6rem)]">{count === 0 ? "Nothing waiting on you" : count === 1 ? "One card on the desk" : `${count} cards on the desk`}</h1>
      {late.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl">Late</h2>
          <ul className="mt-4 grid gap-x-5 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">{late.map(card)}</ul>
        </section>
      )}
      <section className="mt-10">
        <h2 className="text-2xl">Yours, soonest first</h2>
        {yours.length ? <ul className="mt-4 grid gap-x-5 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">{yours.map(card)}</ul> : <p className="mt-3 text-lg text-soft">No other cards have your name on them.</p>}
      </section>
      <div className="mt-14 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <section>
          <h2 className="text-2xl">Projects</h2>
          <ul className="mt-4 grid gap-4">
            {mine.map((p) => {
              const n = (s: string) => all.filter((t) => t.projectId === p.id && t.status === s).length;
              return <li key={p.id}><Link to={`/app/projects/${p.id}`} className="lift block transition-transform hover:-translate-y-0.5"><Strip name={p.name} done={n("done")} doing={n("in_progress")} todo={n("todo")} /></Link></li>;
            })}
          </ul>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-soft">{[["bg-iris", "Done"], ["bg-[#d9829f]", "Doing"], ["bg-[#8b8290]", "To do"]].map(([c, n]) => <span key={n} className="inline-flex items-center gap-2"><i className={`h-3.5 w-3.5 rounded-[2px] ${c}`} />{n}</span>)}</p>
        </section>
        <div className="grid content-start gap-12">
          {load.length > 0 && (
            <section>
              <h2 className="text-2xl">Who has what</h2>
              <ul className="mt-4 grid gap-3">
                {load.map(({ p, open }) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <Face user={p} size={34} /><span className="w-20 shrink-0 truncate font-semibold">{p.name}</span>
                    <span className="flex" aria-hidden="true">{open.slice(0, 9).map((t, i) => <i key={t.id} className={`paper p-${paperOf[t.priority]} -ml-2 h-9 w-7 rounded-[2px] shadow-md first:ml-0`} style={{ rotate: `${((i * 7) % 5) - 2}deg` }} />)}</span>
                    <span className="ml-auto text-soft">{open.length}<span className="sr-only"> open</span></span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {done.length > 0 && (
            <section>
              <h2 className="text-2xl">Flown lately</h2>
              <ul className="mt-3">{done.map((t) => <li key={t.id} className="flex items-center gap-3 border-b border-rule py-1 last:border-0"><img src="/paper/plane.webp" width={400} height={400} alt="" className="h-11 w-11" /><span className="min-w-0 truncate">{t.title}</span></li>)}</ul>
            </section>
          )}
        </div>
      </div>
      {open && <TaskDialog task={open} projectId={open.projectId} onClose={() => setOpen(null)} />}
    </>
  );
}
