import { useState } from "react";
import { DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, closestCorners, useDroppable, useSensor, useSensors, type DragEndEvent, type DragOverEvent, type KeyboardCoordinateGetter } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { STATUSES, type Status, type Task, type User } from "./types";
import { place } from "./rules";
import { Card, paperOf } from "./Card";
import { fly } from "./fly";

interface Props {
  tasks: Task[];
  people: User[];
  onMove: (id: string, status: Status, index: number) => void;
  onOpen?: (t: Task) => void;
  onAdd?: (status: Status) => void;
  empty?: string;
}

export default function Board({ tasks, people, onMove, onOpen, onAdd, empty = "Drop a card here" }: Props) {
  // While a card is in the air the board shows where it would land. Nothing is saved until it is let go.
  const [preview, setPreview] = useState<Task[] | null>(null);
  const [held, setHeld] = useState<Task | null>(null);
  const shown = preview ?? tasks;
  const column = (s: Status) => shown.filter((t) => t.status === s).sort((a, b) => a.order - b.order);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: byKey }),
  );
  const statusOf = (id: string) => (STATUSES.find((s) => s.id === id)?.id ?? shown.find((t) => t.id === id)?.status) as Status;
  const target = (over: string) => {
    const s = statusOf(over);
    const i = column(s).findIndex((t) => t.id === over);
    return { s, i: i < 0 ? column(s).length : i };
  };
  // Left and right jump a whole column; up and down go card by card.
  function byKey(...[event, args]: Parameters<KeyboardCoordinateGetter>) {
    const step = event.code === "ArrowRight" ? 1 : event.code === "ArrowLeft" ? -1 : 0;
    if (!step) return sortableKeyboardCoordinates(event, args);
    event.preventDefault();
    const { active, over, droppableRects } = args.context;
    const at = STATUSES.findIndex((s) => s.id === statusOf(String(over?.id ?? active?.id)));
    const rect = droppableRects.get(STATUSES[at + step]?.id);
    return rect && { x: rect.left + 16, y: Math.min(Math.max(args.currentCoordinates.y, rect.top + 72), rect.top + rect.height) };
  }
  const over = ({ active, over }: DragOverEvent) => {
    if (!over || active.id === over.id) return;
    const { s, i } = target(String(over.id));
    if (s && s !== statusOf(String(active.id))) setPreview(place(shown, String(active.id), s, i));
  };
  const end = ({ active, over }: DragEndEvent) => {
    const card = tasks.find((t) => t.id === active.id);
    if (card && over) {
      const { s, i } = target(String(over.id));
      const last = active.id === over.id ? column(s).findIndex((t) => t.id === card.id) : i;
      if (s !== card.status || last !== card.order) onMove(card.id, s, last);
      const rect = active.rect.current.translated;
      if (s === "done" && card.status !== "done" && rect) fly(new DOMRect(rect.left, rect.top, rect.width, rect.height), paperOf[card.priority]);
    }
    setHeld(null);
    setPreview(null);
  };
  const toggle = (t: Task, e: React.MouseEvent<HTMLElement>) => {
    const done = t.status === "done";
    if (!done) fly(e.currentTarget.closest("[data-card]")!.getBoundingClientRect(), paperOf[t.priority]);
    onMove(t.id, done ? "todo" : "done", 0);
  };
  const name = (id: string | number) => shown.find((t) => t.id === id)?.title ?? "";
  const lane = (id: string | number) => STATUSES.find((s) => s.id === statusOf(String(id)))?.name ?? "";

  return (
    <DndContext
      id="board"
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={({ active }) => setHeld(tasks.find((t) => t.id === active.id) ?? null)}
      onDragOver={over}
      onDragEnd={end}
      onDragCancel={() => { setHeld(null); setPreview(null); }}
      accessibility={{
        screenReaderInstructions: { draggable: "Press space to pick this card up, the arrow keys to move it, and space again to put it down. Escape cancels." },
        announcements: {
          onDragStart: ({ active }) => `Picked up ${name(active.id)}.`,
          onDragOver: ({ active, over }) => (over ? `${name(active.id)} is over ${lane(over.id)}.` : undefined),
          onDragEnd: ({ active, over }) => (over ? `${name(active.id)} is now in ${lane(over.id)}.` : `${name(active.id)} went back.`),
          onDragCancel: ({ active }) => `${name(active.id)} went back.`,
        },
      }}
    >
      <div className="grid items-start gap-4 md:grid-cols-3 lg:gap-6">
        {STATUSES.map((s) => (
          <Lane key={s.id} id={s.id} name={s.name} cards={column(s.id)} people={people} onOpen={onOpen} onAdd={onAdd} onToggle={toggle} heldId={held?.id} empty={empty} />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 220, easing: "cubic-bezier(.2,1,.4,1)" }}>{held && <Card task={held} person={people.find((p) => p.id === held.assigneeId)} held />}</DragOverlay>
    </DndContext>
  );
}

function Lane({ id, name, cards, people, onOpen, onAdd, onToggle, heldId, empty }: { id: Status; name: string; cards: Task[]; people: User[]; onOpen?: (t: Task) => void; onAdd?: (s: Status) => void; onToggle: (t: Task, e: React.MouseEvent<HTMLElement>) => void; heldId?: string; empty: string }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <section ref={setNodeRef} aria-label={name} className={`lane p-3 sm:p-4 ${isOver ? "over" : ""}`}>
      <header className="mb-3 flex min-h-11 items-center justify-between pl-1">
        <h2 className="text-lg tracking-[-0.01em]">{name} <span className="ml-1 font-medium text-soft">{cards.length}</span></h2>
        {onAdd && (
          <button type="button" onClick={() => onAdd(id)} aria-label={`Add a card to ${name}`} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10">
            <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true"><path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          </button>
        )}
      </header>
      <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <ul className="grid min-h-[5.5rem] content-start gap-3">
          {cards.map((t) => <Slot key={t.id} task={t} person={people.find((p) => p.id === t.assigneeId)} onOpen={onOpen} onToggle={onToggle} ghost={heldId === t.id} />)}
          {!cards.length && <li className="grid min-h-[5.5rem] place-items-center rounded-[3px] border-2 border-dashed border-white/15 text-soft">{empty}</li>}
        </ul>
      </SortableContext>
    </section>
  );
}

function Slot({ task, person, onOpen, onToggle, ghost }: { task: Task; person?: User; onOpen?: (t: Task) => void; onToggle: (t: Task, e: React.MouseEvent<HTMLElement>) => void; ghost: boolean }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition } = useSortable({ id: task.id });
  const { onKeyDown, ...pointer } = (listeners ?? {}) as Record<string, React.EventHandler<React.SyntheticEvent>>;
  return (
    <li ref={setNodeRef} {...pointer} style={{ transform: CSS.Translate.toString(transform), transition }} className={`cursor-grab touch-manipulation select-none ${ghost ? "opacity-30" : ""}`}>
      <Card task={task} person={person} onOpen={onOpen && (() => onOpen(task))} onDone={(e) => onToggle(task, e)}>
        <button type="button" ref={setActivatorNodeRef} {...attributes} onKeyDown={onKeyDown} aria-label={`Move “${task.title}”`} className="grid h-11 w-11 cursor-grab place-items-center rounded-full opacity-60 hover:opacity-100 focus-visible:opacity-100">
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true" fill="currentColor">{[4, 10, 16].flatMap((y) => [6.5, 13.5].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.7" />))}</svg>
        </button>
      </Card>
    </li>
  );
}
