"use client";

import Image from "next/image";
import { FiFileText } from "react-icons/fi";
import type { PointerEvent } from "react";

interface CertificatePaperProps {
  title: string;
  preview?: string;
  href: string | null;
}

export default function CertificatePaper({ title, preview, href }: CertificatePaperProps) {
  function tilt(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty("--paper-x", `${-y * 9}deg`);
    event.currentTarget.style.setProperty("--paper-y", `${x * 9}deg`);
  }

  function reset(event: PointerEvent<HTMLAnchorElement>) {
    event.currentTarget.style.removeProperty("--paper-x");
    event.currentTarget.style.removeProperty("--paper-y");
  }

  const document = preview ? <Image src={preview} alt={`${title} certificate`} width={1200} height={928} sizes="(max-width: 700px) 85vw, 640px" /> : <FiFileText aria-hidden="true" />;

  return (
    <div className="certificate-display">
      {href ? (
        <a className="certificate-paper" href={href} target="_blank" rel="noopener noreferrer" onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
          {document}
          <span className="sr-only">Open certificate PDF (opens in a new tab)</span>
        </a>
      ) : <div className="certificate-paper">{document}</div>}
    </div>
  );
}
