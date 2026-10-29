"use client";

import Link from "next/link";
import { pageShell } from "@/lib/styles";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className={`state-page min-h-[65vh] py-20 ${pageShell}`} role="alert">
      <p className="section-label my-6">Something didn&apos;t load</p>
      <h1 className="text-[36px] leading-[1.15] font-medium tracking-[-0.055em]">Let&apos;s give that<br />another try.</h1>
      <p className="my-6">The page couldn&apos;t be displayed. Try again, or return to the homepage.</p>
      <div className="hero-actions mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button className="button button-primary" type="button" onClick={reset}>Try again</button>
        <Link className="button inline-flex min-h-11 items-center gap-3 text-[14px]" href="/">Go home</Link>
      </div>
    </section>
  );
}
