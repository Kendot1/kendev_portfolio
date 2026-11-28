"use client";

import Image from "next/image";
import { useId, useState } from "react";

export type Preview = { label: string; src: string; alt: string; caption: string };

export default function ProjectPreview({ title, views, sizes }: { title: string; views: readonly Preview[]; sizes: string }) {
  const frame = useId();
  const [requested, setRequested] = useState(0);
  const [loaded, setLoaded] = useState<number[]>([0]);
  const [failed, setFailed] = useState<number | null>(null);
  const [lastVisible, setLastVisible] = useState(0);
  const active = loaded.includes(requested) ? requested : lastVisible;

  function select(index: number) {
    setLastVisible(active);
    setFailed(null);
    setRequested(index);
  }

  return (
    <div className="preview-station">
      {views.length > 1 && <div className="preview-controls" role="group" aria-label={`${title} preview views`}>
        {views.map((view, index) => <button key={view.src} type="button" aria-controls={frame} aria-pressed={active === index} onClick={() => select(index)}>{view.label}</button>)}
      </div>}
      <figure>
        <div id={frame} className="preview-frame">
          {views.map((view, index) => (index === requested || loaded.includes(index)) && (
            <div key={view.src} className="preview-shot" data-visible={active === index} aria-hidden={active !== index}>
              <Image src={view.src} alt={view.alt} fill sizes={sizes} loading={index === 0 ? "lazy" : "eager"} onLoad={() => {
                if (index !== 0) setLoaded(previous => previous.includes(index) ? previous : [...previous, index]);
              }} onError={() => setFailed(index)} />
            </div>
          ))}
        </div>
        <figcaption className="preview-caption" aria-live="polite" aria-atomic="true">
          {failed === requested ? "This screenshot could not load. Try opening it directly." : active !== requested ? `Loading ${views[requested].label.toLowerCase()}…` : views[active].caption}
        </figcaption>
      </figure>
      <a className="portfolio-link text-sm" href={views[failed === requested ? requested : active].src}>Open full-size screenshot<span className="sr-only">: {title}, {views[failed === requested ? requested : active].label}</span></a>
    </div>
  );
}
