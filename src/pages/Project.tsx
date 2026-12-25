import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Board from "../Board";
import { Face } from "../Card";
import TaskDialog from "../TaskDialog";
import { Dialog, Meta } from "../ui";
import { LOCAL, act, useStore } from "../store";
import { roleIn } from "../rules";
import type { Project, Role, Status, Task, User } from "../types";

const teamOf = (p: Project | undefined, people: User[]) => (p?.members ?? []).map((m) => ({ ...m, user: people.find((u) => u.id === m.userId)! })).filter((m) => m.user);

export default function ProjectPage() {
  const { id = "" } = useParams();
  const { me, people, projects, tasks } = useStore();
  const [open, setOpen] = useState<{ task?: Task; status?: Status } | null>(null);
  const [team, setTeam] = useState(false);
  const [who, setWho] = useState("");
  const [q, setQ] = useState("");
  const project = projects.find((p) => p.id === id);
  const role = roleIn(project, me);
  if (!project || !role)
    return (
      <div className="py-16 text-center">
        <h1 className="text-4xl sm:text-5xl">{project ? "You’re not on this project" : "That project isn’t here"}</h1>
        <p className="mx-auto mt-4 max-w-[42ch] text-lg text-soft">{project ? "Ask one of its admins to add you." : "It may have been deleted, or it lives in another browser."}</p>
        <Link to="/app/projects" className="btn mt-7">See your projects</Link>
      </div>
    );
  const members = teamOf(project, people);
  const all = tasks.filter((t) => t.projectId === id);
  const shown = all.filter((t) => (!who || t.assigneeId === who) && (!q || `${t.title} ${t.description}`.toLowerCase().includes(q.toLowerCase())));
  const move = (taskId: string, status: Status, index: number) => {
    // With a filter on, turn the place on screen into the place in the full column.
    const next = shown.filter((t) => t.status === status && t.id !== taskId).sort((a, b) => a.order - b.order)[index];
    const column = all.filter((t) => t.status === status && t.id !== taskId).sort((a, b) => a.order - b.order);
    act.move(taskId, status, next ? column.findIndex((t) => t.id === next.id) : column.length);
  };
  return (
    <>
      <Meta title={`${project.name}, TeamFlow`} />
      <Link to="/app/projects" className="-mt-2 mb-2 inline-flex min-h-11 items-center text-soft underline-offset-4 hover:text-ink hover:underline">All projects</Link>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0">
          <h1 className="text-[clamp(2.2rem,5.4vw,4rem)] [overflow-wrap:anywhere]">{project.name}</h1>
          {project.description && <p className="mt-3 max-w-[60ch] text-lg text-soft">{project.description}</p>}
        </div>
        <button onClick={() => setTeam(true)} className="btn-line !pl-2"><span className="flex -space-x-2">{members.slice(0, 5).map((m) => <Face key={m.userId} user={m.user} size={32} />)}</span>{role === "admin" ? "Manage people" : "See people"}</button>
      </div>
      <div className="mb-5 mt-7 flex flex-wrap gap-3">
        <div className="min-w-0 flex-1 basis-56 sm:max-w-xs"><label htmlFor="q" className="sr-only">Find a card</label><input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a card" className="field" /></div>
        <div><label htmlFor="w" className="sr-only">Whose cards</label><select id="w" value={who} onChange={(e) => setWho(e.target.value)} className="field"><option value="">Everyone’s cards</option>{members.map((m) => <option key={m.userId} value={m.userId}>{m.user.name}</option>)}</select></div>
        <button className="btn ml-auto" onClick={() => setOpen({ status: "todo" })}>Add card</button>
      </div>
      <Board tasks={shown} people={people} onMove={move} onOpen={(task) => setOpen({ task })} onAdd={(status) => setOpen({ status })} empty={q || who ? "Nothing matches" : "Drop a card here"} />
      {open && <TaskDialog task={open.task} status={open.status} projectId={id} onClose={() => setOpen(null)} />}
      {team && <Team id={id} onClose={() => setTeam(false)} />}
    </>
  );
}

function Team({ id, onClose }: { id: string; onClose: () => void }) {
  const go = useNavigate();
  const { me, people, projects, tasks } = useStore();
  const project = projects.find((p) => p.id === id);
  const role = roleIn(project, me);
  const members = teamOf(project, people);
  const [name, setName] = useState("");
  const [as, setAs] = useState<Role>("member");
  const [error, setError] = useState("");
  const admin = role === "admin";
  const count = tasks.filter((t) => t.projectId === id).length;
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError(LOCAL ? "Type a name." : "Type their email.");
    const problem = await act.addMember(id, name.trim(), as);
    if (problem) return setError(problem);
    setName("");
  };
  return (
    <Dialog title="People" onClose={onClose}>
      <ul className="grid gap-1">
        {members.map((m) => (
          <li key={m.userId} className="flex flex-wrap items-center gap-3 border-b border-rule py-1.5">
            <Face user={m.user} size={34} />
            <span className="mr-auto font-semibold">{m.user.name}</span>
            {m.userId === project!.ownerId ? <span className="flex min-h-11 items-center px-3 text-soft">Owner</span> : admin ? (
              <>
                <select aria-label={`${m.user.name}’s role`} value={m.role} onChange={(e) => act.setRole(id, m.userId, e.target.value as Role)} className="min-h-11 rounded-[3px] bg-[#fbf5ea] px-2 text-night ring-1 ring-inset ring-[#8b7d6a]"><option value="member">Member</option><option value="admin">Admin</option></select>
                <button className="link" onClick={() => act.removeMember(id, m.userId)} aria-label={`Remove ${m.user.name}`}>Remove</button>
              </>
            ) : <span className="flex min-h-11 items-center px-3 text-soft">{m.role === "admin" ? "Admin" : "Member"}</span>}
          </li>
        ))}
      </ul>
      {admin && (
        <>
          <form onSubmit={add} noValidate className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
            <div><label className="label" htmlFor="m">{LOCAL ? "Add someone by name" : "Add someone by email"}</label><input id="m" type={LOCAL ? "text" : "email"} maxLength={80} value={name} onChange={(e) => { setName(e.target.value); setError(""); }} aria-describedby="me" className="field" /></div>
            <div><label className="sr-only" htmlFor="r">Role</label><select id="r" value={as} onChange={(e) => setAs(e.target.value as Role)} className="field"><option value="member">Member</option><option value="admin">Admin</option></select></div>
            <button className="btn">Add</button>
          </form>
          <p id="me" role={error ? "alert" : undefined} className={`mt-2 ${error ? "font-semibold text-[#8f1c48]" : "text-soft"}`}>{error || (LOCAL ? "Pick them under “Viewing as” to see the board with their role." : "They need a TeamFlow account first.")}</p>
          <button className="link mt-6 !text-[#8f1c48]" onClick={() => { if (confirm(`Delete “${project!.name}” and its ${count} cards? This can't be undone.`)) { act.removeProject(id); go("/app/projects"); } }}>Delete this project</button>
        </>
      )}
    </Dialog>
  );
}
