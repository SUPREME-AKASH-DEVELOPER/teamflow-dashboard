import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { LOCAL, act, hasSession, hush, leave, refresh, useNote, useStore } from "./store";
import { Meta } from "./ui";
import Home from "./pages/Home";
import Desk from "./pages/Desk";
import Projects from "./pages/Projects";
import ProjectPage from "./pages/Project";
import Enter from "./pages/Enter";

export function Logo() {
  return (
    <Link to="/" className="flex min-h-11 items-center gap-2.5 text-xl font-bold tracking-[-0.03em]">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true"><path d="M3 15L29 4l-7 23-7-8z" fill="#f1e7d6" /><path d="M29 4L15 19l-1 8 4-5z" fill="#c9517f" /><path d="M29 4L3 15l12 4z" fill="#f7f2ec" /></svg>
      TeamFlow
    </Link>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { me, people } = useStore();
  const [state, setState] = useState<"wait" | "ok" | string>(LOCAL ? "ok" : "wait");
  const go = useNavigate();
  useEffect(() => {
    if (!LOCAL && hasSession()) refresh().then(() => setState("ok"), (e: Error) => setState(e.message));
  }, []);
  if (!hasSession()) return <Navigate to="/login" replace />;
  if (state !== "ok" || !me) return <main className="grid min-h-screen place-items-center px-6 text-center"><p role="status" className="text-lg">{state === "wait" ? "Opening your desk…" : state}{state !== "wait" && <><br /><button className="link" onClick={() => location.reload()}>Try again</button></>}</p></main>;
  const tab = ({ isActive }: { isActive: boolean }) => `inline-flex min-h-11 items-center rounded-full px-4 font-semibold ${isActive ? "bg-white/10" : "text-soft hover:text-ink"}`;
  return (
    <>
      <header className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
        <Logo />
        <nav aria-label="Main" className="order-3 -ml-2 flex gap-1 max-sm:w-full sm:order-none sm:ml-0 sm:mr-auto">
          <NavLink end to="/app" className={tab}>Desk</NavLink>
          <NavLink to="/app/projects" className={tab}>Projects</NavLink>
        </nav>
        {LOCAL ? (
          <label className="flex items-center gap-2 text-soft">
            <span className="max-[400px]:sr-only">Viewing as</span>
            <select value={me} onChange={(e) => act.viewAs(e.target.value)} className="min-h-11 rounded-full bg-[#2f2b34] px-3 font-semibold text-ink ring-1 ring-inset ring-white/20">
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        ) : (
          <button className="link" onClick={() => { leave(); go("/"); }}>Log out</button>
        )}
      </header>
      <main className="wrap pb-24 pt-6 sm:pt-10">{children}</main>
      {LOCAL && (
        <footer className="wrap flex flex-wrap items-center gap-x-6 py-5 text-soft">
          <p>Saved in this browser only.</p>
          <button className="link !text-ink" onClick={() => confirm("Put the example projects back? Your own projects will be deleted.") && act.startOver()}>Start over</button>
        </footer>
      )}
    </>
  );
}

function Toast() {
  const note = useNote();
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(hush, 6000);
    return () => clearTimeout(t);
  }, [note]);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 grid justify-items-center px-4">
      {note && (
        <p key={note.key} className="toast paper p-pink on-paper lift pointer-events-auto flex min-h-[3.25rem] max-w-full items-center gap-4 rounded-[3px] pl-5 pr-3 font-semibold">
          <span className="py-2">{note.text}</span>
          {note.undo && <button className="link px-2" onClick={() => { note.undo!(); hush(); }}>Undo</button>}
        </p>
      )}
    </div>
  );
}

const Lost = () => (
  <main className="paper p-table grid min-h-screen place-items-center overflow-hidden px-6 text-center">
    <div>
      <img src="/paper/plane.webp" width={400} height={400} alt="" className="mx-auto w-52" />
      <h1 className="mt-4 text-4xl sm:text-6xl">This one flew off</h1>
      <p className="mt-4 text-lg text-soft">There is no page at this address.</p>
      <Link to="/" className="btn mt-7">Back to TeamFlow</Link>
    </div>
  </main>
);

export const Pages = () => (
  <>
    <Meta />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/app" element={<Shell><Desk /></Shell>} />
      <Route path="/app/projects" element={<Shell><Projects /></Shell>} />
      <Route path="/app/projects/:id" element={<Shell><ProjectPage /></Shell>} />
      <Route path="/login" element={LOCAL ? <Navigate to="/app" replace /> : <Enter key="in" mode="login" />} />
      <Route path="/signup" element={LOCAL ? <Navigate to="/app" replace /> : <Enter key="up" mode="signup" />} />
      <Route path="*" element={<Lost />} />
    </Routes>
    <Toast />
  </>
);
