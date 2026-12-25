import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { act, useStore } from "../store";
import { inkOf } from "../Card";
import { Dialog } from "../ui";
import { PAPERS, type Paper } from "../types";

export default function Projects() {
  const { me, projects, tasks } = useStore();
  const [params, setParams] = useSearchParams();
  const mine = projects.filter((p) => p.ownerId === me || p.members.some((m) => m.userId === me));
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="text-[clamp(2.4rem,6vw,4.6rem)]">Projects</h1>
        <button className="btn" onClick={() => setParams({ new: "" })}>New project</button>
      </div>
      {mine.length ? (
        <ul className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {mine.map((p) => {
            const of = tasks.filter((t) => t.projectId === p.id);
            const open = of.filter((t) => t.status !== "done").length;
            return (
              <li key={p.id}>
                <Link to={`/app/projects/${p.id}`} className="folder lift">
                  <span className={`tab paper p-${p.color}`} />
                  {Array.from({ length: Math.min(open, 3) }, (_, i) => <span key={i} className={`leaf paper ${["p-beige", "p-pink", "p-tan"][i]}`} style={{ "--n": 3 - i, marginTop: i * 5 } as React.CSSProperties} />)}
                  <span className={`front paper p-${p.color} ${inkOf(p.color)} flex flex-col justify-between p-5 sm:p-6`}>
                    <span className="block"><span className="block text-2xl font-bold leading-tight tracking-[-0.03em] [overflow-wrap:anywhere]">{p.name}</span><span className="mt-2 line-clamp-2 block text-soft">{p.description}</span></span>
                    <span className="mt-5 block font-semibold">{of.length === 0 ? "No cards yet" : open === 0 ? "All done" : `${open} to finish`}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-8 text-lg text-soft">No projects yet. Start one and add your first card.</p>
      )}
      {params.has("new") && <NewProject onClose={() => setParams({}, { replace: true })} />}
    </>
  );
}

function NewProject({ onClose }: { onClose: () => void }) {
  const go = useNavigate();
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [color, setColor] = useState<Paper>("purple");
  const [error, setError] = useState("");
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Give the project a name.");
    const id = await act.addProject(name.trim(), about.trim(), color);
    if (id) go(`/app/projects/${id}`);
  };
  return (
    <Dialog title="New project" onClose={onClose}>
      <form onSubmit={save} noValidate className="grid gap-5">
        <div>
          <label className="label" htmlFor="n">Name</label>
          <input id="n" autoFocus maxLength={80} value={name} onChange={(e) => { setName(e.target.value); setError(""); }} aria-invalid={!!error} aria-describedby={error ? "ne" : undefined} className="field" />
          {error && <p id="ne" role="alert" className="mt-1.5 font-semibold text-[#8f1c48]">{error}</p>}
        </div>
        <div><label className="label" htmlFor="b">What it’s for</label><textarea id="b" rows={2} maxLength={300} value={about} onChange={(e) => setAbout(e.target.value)} className="field" /></div>
        <fieldset>
          <legend className="label">Folder</legend>
          <div className="flex flex-wrap gap-2">{PAPERS.map((c) => <label key={c} className={`paper p-${c} grid h-12 w-14 cursor-pointer place-items-center rounded-[3px] outline-offset-2 has-[:checked]:outline has-[:checked]:outline-[3px] has-[:checked]:outline-night has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-iris`}><input type="radio" name="c" className="sr-only" checked={color === c} onChange={() => setColor(c)} /><span className="sr-only">{c}</span></label>)}</div>
        </fieldset>
        <button className="btn justify-self-start">Create project</button>
      </form>
    </Dialog>
  );
}
