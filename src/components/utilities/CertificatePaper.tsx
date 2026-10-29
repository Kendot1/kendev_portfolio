"use client";

import Image from "next/image";
import { FiFileText } from "react-icons/fi";
import type { PointerEvent } from "react";

interface CertificatePaperProps {
  title: string;
  preview?: string;
  href: string | null;
}

const paperStyles = "certificate-paper relative isolate block bg-white [transform:rotateX(var(--paper-x,3deg))_rotateY(var(--paper-y,-4deg))_rotateZ(-3deg)] group-even/certificate:[transform:rotateX(var(--paper-x,3deg))_rotateY(var(--paper-y,4deg))_rotateZ(3deg)] [box-shadow:1px_2px_0_#c6c7c2,3px_5px_0_#e3e3de,8px_22px_22px_-14px_rgb(23_33_38_/_35%)] [transition:transform_180ms_ease-out,box-shadow_180ms_ease-out] after:pointer-events-none after:absolute after:inset-0 after:[box-shadow:inset_0_0_0_1px_rgb(23_33_38_/_10%)] after:content-[''] hover:[box-shadow:1px_2px_0_#c6c7c2,3px_5px_0_#e3e3de,12px_32px_30px_-16px_rgb(23_33_38_/_38%)] focus-visible:[box-shadow:1px_2px_0_#c6c7c2,3px_5px_0_#e3e3de,12px_32px_30px_-16px_rgb(23_33_38_/_38%)] motion-reduce:[transform:rotate(-2deg)]!";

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

  const document = preview ? <Image className="h-auto w-full [filter:brightness(var(--document-brightness))]" src={preview} alt={`${title} certificate`} width={1200} height={928} sizes="(max-width: 700px) 85vw, 640px" /> : <FiFileText className="block h-[180px] w-full p-[50px] text-muted" aria-hidden="true" />;

  return (
    <div className="certificate-display px-6 pt-7 pb-[38px] perspective-[1100px] mobile:px-3.5 mobile:pt-4 mobile:pb-7">
      {href ? (
        <a className={paperStyles} href={href} target="_blank" rel="noopener noreferrer" onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
          {document}
          <span className="sr-only">Open certificate PDF (opens in a new tab)</span>
        </a>
      ) : <div className={paperStyles}>{document}</div>}
    </div>
  );
}
