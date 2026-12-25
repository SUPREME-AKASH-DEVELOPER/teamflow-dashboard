import type { Priority, Task, User } from "./types";
import { dueText, isLate } from "./rules";

export const paperOf: Record<Priority, string> = { high: "rose", medium: "beige", low: "tan" };
export const inkOf = (paper: string) => (["purple", "rose", "grey"].includes(paper) ? "on-dark" : "on-paper");
const TINT = ["#5a209f", "#96305a", "#4b4751", "#7a5320", "#84237a", "#3b3a63"];

export function Face({ user, size = 28 }: { user: User; size?: number }) {
  const n = [...user.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return (
    <span title={user.name} className="grid shrink-0 place-items-center rounded-full font-semibold text-white ring-2 ring-white/70" style={{ width: size, height: size, fontSize: size * 0.42, background: TINT[n % TINT.length] }}>
      <span aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>
      <span className="sr-only">{user.name}</span>
    </span>
  );
}

/** One task, on paper. The colour is its priority: rose is urgent, beige is normal, tan can wait. */
export function Card({ task, person, onOpen, onDone, held, children }: { task: Task; person?: User; onOpen?: () => void; onDone?: (e: React.MouseEvent<HTMLButtonElement>) => void; held?: boolean; children?: React.ReactNode }) {
  const paper = paperOf[task.priority];
  const done = task.status === "done";
  const late = isLate(task);
  return (
    <article data-card className={`card paper p-${paper} ${inkOf(paper)} ${held ? "held" : ""} ${done ? "folded opacity-80" : ""}`}>
      <div className="flex items-start gap-1 p-1.5">
        {onDone && (
          <button type="button" onClick={onDone} aria-label={done ? `Put “${task.title}” back in To do` : `Finish “${task.title}”`} className="group/check grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-ink/10">
            <span className={`grid h-6 w-6 place-items-center rounded-full border-2 border-current ${done ? "bg-ink" : ""}`}>
              <svg viewBox="0 0 16 16" aria-hidden="true" className={`h-3.5 w-3.5 ${done ? (paper === "rose" ? "text-night" : "text-milk") : "opacity-0 group-hover/check:opacity-100"}`}><path d="M3 8.5l3.2 3.2L13 5" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          </button>
        )}
        <div className={`min-w-0 flex-1 py-2 pr-1 ${onDone || held ? "" : "pl-3"}`}>
          <h3 className={`text-[1.05rem] font-semibold leading-snug tracking-[-0.01em] [overflow-wrap:anywhere] ${done ? "line-through decoration-1" : ""}`}>{task.title}</h3>
          {!done && task.description && <p className="mt-1 line-clamp-2 text-[0.95rem] leading-snug text-soft">{task.description}</p>}
          {!done && (task.dueDate || person) && (
            <p className="mt-2.5 flex items-center gap-2 text-[0.95rem] font-medium">
              {person && <Face user={person} size={26} />}
              {task.dueDate && <span className={late ? "rounded-full bg-night px-2.5 py-0.5 text-white" : ""}>{dueText(task.dueDate)}</span>}
            </p>
          )}
        </div>
        <div className="flex flex-col">
          {onOpen && (
            <button type="button" onClick={onOpen} aria-label={`Open “${task.title}”`} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink/10">
              <svg viewBox="0 0 20 20" aria-hidden="true" className="h-[1.1rem] w-[1.1rem]"><path d="M13.5 3.5l3 3L7 16l-3.6.6L4 13z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
            </button>
          )}
          {children}
        </div>
      </div>
    </article>
  );
}
