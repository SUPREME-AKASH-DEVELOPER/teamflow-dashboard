/** Folds a finished card into a paper plane, then lets it go. Decoration only: the card has already moved. */
export function fly(from: DOMRect, paper: string) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  box.style.cssText = `position:fixed;z-index:60;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;pointer-events:none;filter:drop-shadow(0 14px 12px rgb(8 5 14/.5))`;
  const card = document.createElement("div");
  card.className = `paper p-${paper}`;
  card.style.cssText = "position:absolute;inset:0;border-radius:3px";
  const plane = new Image();
  plane.src = "/paper/plane.webp";
  plane.alt = "";
  plane.style.cssText = "position:absolute;left:50%;top:50%;width:9.5rem;height:auto;translate:-50% -50%;opacity:0";
  box.append(card, plane);
  document.body.append(box);
  const right = innerWidth - from.left;
  const up = from.top + from.height + 160;
  card.animate(
    [
      { clipPath: "polygon(0 0,50% 0,100% 0,100% 100%,50% 100%,0 100%)", transform: "none", opacity: 1, easing: "ease-in-out" },
      { clipPath: "polygon(0 60%,50% 0,100% 60%,100% 100%,50% 100%,0 100%)", transform: "scale(.96)", opacity: 1, offset: 0.4, easing: "ease-in-out" },
      { clipPath: "polygon(34% 100%,50% 0,66% 100%,66% 100%,50% 88%,34% 100%)", transform: "scale(.9) rotate(50deg)", opacity: 1, offset: 0.85 },
      { clipPath: "polygon(34% 100%,50% 0,66% 100%,66% 100%,50% 88%,34% 100%)", transform: "scale(.8) rotate(56deg)", opacity: 0 },
    ],
    { duration: 620, fill: "forwards" },
  );
  plane.animate([{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }], { duration: 200, delay: 480, fill: "forwards" });
  box.animate(
    [
      { transform: "none", easing: "ease-in" },
      { transform: `translate(${right * 0.22}px, 46px) rotate(9deg)`, offset: 0.28, easing: "ease-in-out" },
      { transform: `translate(${right * 0.6}px, ${-up * 0.3}px) rotate(-8deg)`, offset: 0.62, easing: "ease-in" },
      { transform: `translate(${right + 220}px, ${-up}px) rotate(-22deg)` },
    ],
    { duration: 1700, delay: 560, fill: "forwards" },
  ).finished.finally(() => box.remove());
}
