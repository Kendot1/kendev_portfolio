"use client";

import { Children, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import styles from "./ProjectDeck.module.css";

type Project = { id: string; title: string; index: string };

export default function ProjectDeck({ projects, children }: { projects: Project[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const deck = useRef<HTMLDivElement>(null);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const count = projects.length;
  const cards = Children.toArray(children);

  function select(index: number, moveFocus = false) {
    if (moveFocus) deck.current?.focus({ preventScroll: true });
    setActive(index);
  }

  function step(direction: number, moveFocus = false) {
    select((active + direction + count) % count, moveFocus);
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1, !(event.target as Element).closest("[data-step]"));
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch" || !event.isPrimary || !matchMedia("(width < 720px)").matches) return;
    if ((event.target as Element).closest("a, button")) return;
    start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const origin = start.current;
    if (!origin || origin.id !== event.pointerId) return;
    start.current = null;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      step(dx < 0 ? 1 : -1, event.currentTarget.contains(document.activeElement));
    }
  }

  return (
    <div className={styles.deck} ref={deck} tabIndex={0} role="group" aria-roledescription="carousel" aria-label="Featured projects" onKeyDown={handleKey}>
      <div className={styles.stage} onPointerDown={startSwipe} onPointerUp={finishSwipe} onPointerCancel={() => { start.current = null; }}>
        {projects.map(({ id, title, index }, i) => {
          const offset = (i - active + count) % count;
          const position = offset === 0 ? "active" : offset === 1 ? "right" : offset === count - 1 ? "left" : "parked";

          return (
            <div className={styles.card} data-project={id} data-position={position} key={id}>
              <article id={id} className={styles.panel} aria-labelledby={`${id}-title`} inert={i !== active}>
                {cards[i]}
              </article>
              {(position === "left" || position === "right") && (
                <button className={styles.peek} type="button" aria-label={`Show ${title}`} aria-controls={id} onClick={event => select(i, event.detail === 0)}>
                  <span className={styles.peekLabel}><span>{index}</span><strong>{title}</strong></span>
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.mobileControls}>
        <button type="button" data-step aria-label="Previous project" onClick={() => step(-1)}><FiChevronLeft aria-hidden="true" /> Previous</button>
        <span aria-hidden="true" className={styles.count}>{projects[active].index} / {String(count).padStart(2, "0")}</span>
        <button type="button" data-step aria-label="Next project" onClick={() => step(1)}>Next <FiChevronRight aria-hidden="true" /></button>
      </div>
      <p className="sr-only" role="status">{projects[active].title}, project {active + 1} of {count}</p>
    </div>
  );
}
