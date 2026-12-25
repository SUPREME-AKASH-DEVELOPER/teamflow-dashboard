import { useState } from "react";
import { Link } from "react-router-dom";
import Board from "../Board";
import { Card, Face } from "../Card";
import { LOCAL, example } from "../store";
import { mayChange, place } from "../rules";
import type { Role, Task } from "../types";
import { Logo } from "../App";

const START = LOCAL ? "/app" : "/signup";

export default function Home() {
  const [demo] = useState(example);
  const [tasks, setTasks] = useState<Task[]>(() => demo.tasks.filter((t) => t.projectId === "site" && t.id !== "t3" && t.id !== "t7"));
  return (
    <>
      <div className="paper p-table">
        <header className="wrap flex items-center justify-between py-4">
          <Logo />
          <Link to={START} className="btn !px-5">Open my board</Link>
        </header>
        <main>
          <section className="wrap pb-16 pt-10 sm:pb-24 sm:pt-16">
            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
              <h1 className="text-[clamp(2.6rem,7.4vw,6.2rem)]">Finish it and<br />watch it fly</h1>
              <p className="max-w-[44ch] text-lg text-soft sm:text-xl">TeamFlow is a task board for small teams. Every task is a card. Tick one below, or drag it to Done.</p>
            </div>
            <div className="mt-10 sm:mt-14">
              <Board tasks={tasks} people={demo.people} onMove={(id, s, i) => setTasks((t) => place(t, id, s, i))} empty="Put one here" />
            </div>
          </section>
        </main>
      </div>
      <Roles />
      <section className="wrap grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-20">
        <div>
          <h2 className="text-[clamp(2rem,4.6vw,3.6rem)]">See what’s stuck before anyone asks</h2>
          <p className="mt-5 max-w-[48ch] text-lg text-soft">Your desk opens on what is late, then what is yours next. Each project gets one strip, cut to size: purple is done, pink is being done, grey hasn’t started.</p>
          <Link to={START} className="link mt-4">Look at the example desk</Link>
        </div>
        <div className="lift grid gap-4" aria-hidden="true">
          {([["New website", 5, 3, 4], ["Diwali stall", 6, 1, 1], ["Hiring", 1, 2, 5]] as const).map(([n, a, b, c]) => <Strip key={n} name={n} done={a} doing={b} todo={c} />)}
        </div>
      </section>
      <section className="paper p-purple on-dark">
        <div className="wrap grid gap-10 py-20 sm:py-24 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="text-3xl sm:text-4xl">Alone, or on your own server</h2>
            <p className="mt-4 max-w-[46ch] text-lg text-soft">In the browser, everything stays on your device. To share boards, run the Express and MongoDB server that comes with the code. Then people sign in and see the same cards.</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 md:justify-end">
            <Link to={START} className="btn">Open my board</Link>
            <a href="https://github.com/SUPREME-AKASH-DEVELOPER/teamflow-dashboard" className="btn-line">Get the code</a>
          </div>
        </div>
      </section>
      <footer className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-8 text-soft">
        <p>Made by <a className="font-semibold text-ink underline underline-offset-4" href="https://akash-portfolio-ashy.vercel.app/">Akash Lakhwan</a></p>
        <Link to={START} className="link">Open my board</Link>
      </footer>
    </>
  );
}

export function Strip({ name, done, doing, todo }: { name: string; done: number; doing: number; todo: number }) {
  const all = done + doing + todo || 1;
  return (
    <div className="paper p-beige on-paper rounded-[3px] p-4 sm:p-5">
      <p className="flex items-baseline justify-between gap-4"><span className="text-lg font-bold tracking-[-0.02em]">{name}</span><span className="font-medium text-soft">{done} of {done + doing + todo} done</span></p>
      <p className="bar mt-3 flex h-5 overflow-hidden rounded-[2px] bg-[#8b8290]"><i className="block h-full bg-violet" style={{ width: `${(done / all) * 100}%` }} /><i className="block h-full bg-[#d9829f]" style={{ width: `${(doing / all) * 100}%` }} /></p>
    </div>
  );
}

const ACTS: [string, string][] = [["status", "Move the card"], ["title", "Change the wording"], ["assignee", "Give it to someone"], ["dueDate", "Set the due date"], ["remove", "Delete it"]];

function Roles() {
  const [role, setRole] = useState<Role>("member");
  const [demo] = useState(example);
  const task = demo.tasks[3];
  return (
    <section className="on-paper paper p-beige">
      <div className="wrap grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div>
          <h2 className="text-[clamp(2rem,4.6vw,3.6rem)]">Not everyone needs scissors</h2>
          <p className="mt-5 max-w-[48ch] text-lg text-soft">Each person is an admin or a member, project by project. Members keep work moving. Admins can also rewrite it, hand it over or throw it away.</p>
          <fieldset className="mt-8 flex flex-wrap gap-2">
            <legend className="label">Look at this card as</legend>
            {(["member", "admin"] as const).map((r) => (
              <label key={r} className="inline-flex min-h-[2.875rem] cursor-pointer items-center gap-2 rounded-full px-5 font-semibold ring-2 ring-inset ring-night/30 has-[:checked]:bg-night has-[:checked]:text-milk has-[:checked]:ring-night has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violet">
                <input type="radio" name="role" className="sr-only" checked={role === r} onChange={() => setRole(r)} />
                <Face user={r === "member" ? demo.people[2] : demo.people[1]} size={26} />{r === "member" ? "Dev, a member" : "Meera, an admin"}
              </label>
            ))}
          </fieldset>
        </div>
        <div className="lift relative">
          <Card task={task} person={demo.people[2]} />
          <ul className="mt-5 grid gap-px overflow-hidden rounded-[3px]">
            {ACTS.map(([field, text]) => {
              const ok = mayChange(role, [field]);
              return (
                <li key={field} className={`flex min-h-[3.25rem] items-center justify-between gap-4 px-5 font-semibold transition-colors duration-300 ${ok ? "bg-violet text-white" : "bg-[#cdbd9f] text-[#51464f]"}`}>
                  <span className={ok ? "" : "line-through decoration-1"}>{text}</span>
                  <span className="text-[0.95rem] font-medium">{ok ? "Yes" : "Admins only"}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
