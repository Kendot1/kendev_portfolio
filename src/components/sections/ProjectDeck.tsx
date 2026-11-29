"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import styles from "./ProjectDeck.module.css";

type Project = { id: string; title: string; summary: string; image: string; imageWidth: number; imageHeight: number; liveUrl: string | null; githubUrl: string | null };

export default function ProjectDeck({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);
  const deck = useRef<HTMLDivElement>(null);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const count = projects.length;

  function select(index: number, moveFocus = false) {
    if (index === active) return;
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
    if (event.pointerType !== "touch" || !event.isPrimary || !matchMedia("(max-width: 767px)").matches) return;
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
    <div className={styles.deck} ref={deck} data-project-deck tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Featured projects" onKeyDown={handleKey}>
      <div className={styles.stage} data-active-project={projects[active].id} onPointerDown={startSwipe} onPointerUp={finishSwipe} onPointerCancel={() => { start.current = null; }}>
        {projects.map(({ id, title, summary, image }, i) => {
          const offset = (i - active + count) % count;
          const position = offset === 0 ? "active" : offset === 1 ? "right" : offset === count - 1 ? "left" : "parked";

          return (
            <div className={styles.card} data-project={id} data-position={position} key={id}>
              <article id={id} className={styles.cardInner} data-project-card aria-labelledby={`${id}-title`} inert={position !== "active"}>
                <div className={styles.face} data-project-face>
                  <div className={styles.visual} data-project-artwork>
                    <Image
                      className={styles.previewImage}
                      src={image}
                      width={projects[i].imageWidth}
                      height={projects[i].imageHeight}
                      sizes="(max-width: 767px) calc(100vw - 48px), 400px"
                      alt={`${title} product preview`}
                      priority={i === 0}
                    />
                  </div>
                  <div className={styles.copy}>
                    <div className={styles.titleRow}>
                      <span className={styles.projectIcon} aria-hidden="true">
                        <Image src={image} width={28} height={28} sizes="28px" alt="" />
                      </span>
                      <h3 id={`${id}-title`} className={styles.title}>{title}</h3>
                    </div>
                    <p className={`${styles.summary} text-muted`}>{summary}</p>
                    <div className={styles.actions} aria-label={`${title} links`}>
                      {projects[i].liveUrl ? (
                        <a className={styles.projectLink} href={projects[i].liveUrl} target="_blank" rel="noopener noreferrer">
                          Live project <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      ) : (
                        <span className={styles.statusBadge}>Internal project</span>
                      )}
                      {projects[i].githubUrl && (
                        <a className={styles.projectLink} href={projects[i].githubUrl} target="_blank" rel="noopener noreferrer">
                          Source code <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
              {position !== "active" && position !== "parked" && (
                <button className={styles.peek} type="button" data-position-select aria-label={`Select ${title}`} aria-controls={id} onClick={event => select(i, event.detail === 0)} />
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.mobileControls}>
        <button type="button" data-step aria-label="Previous project" onClick={() => step(-1)}>Previous</button>
        <button type="button" data-step aria-label="Next project" onClick={() => step(1)}>Next</button>
      </div>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{projects[active].title}, project {active + 1} of {count}</p>
    </div>
  );
}
