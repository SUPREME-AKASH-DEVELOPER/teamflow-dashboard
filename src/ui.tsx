import { useEffect, useRef, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { PAGES } from "./pages";

/** Sets the tab title and scrolls up when the address changes. */
export function Meta({ title }: { title?: string }) {
  const { pathname } = useLocation();
  useEffect(() => {
    const t = title ?? PAGES[pathname]?.title;
    if (t) document.title = t;
  }, [pathname, title]);
  useEffect(() => void scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }), [pathname]);
  return null;
}

/** A sheet of paper that slides over the page. Esc and a click outside both close it. */
export function Dialog({ title, onClose, children, className = "p-beige" }: { title: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onMouseDown={(e) => e.target === ref.current && ref.current.close()} className={`sheet paper on-paper ${className}`}>
      <div className="p-6 sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="text-2xl leading-tight sm:text-3xl">{title}</h2>
          <button type="button" onClick={() => ref.current?.close()} className="-mr-2 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full text-2xl leading-none hover:bg-black/10" aria-label="Close">
            <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
