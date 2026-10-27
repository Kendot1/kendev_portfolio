"use client";

import Link from "next/link";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="state-page page-shell" role="alert"><p className="section-label">Something didn&apos;t load</p><h1>Let&apos;s give that<br />another try.</h1><p>The page couldn&apos;t be displayed. Try again, or return to the homepage.</p><div className="hero-actions"><button className="button button-primary" type="button" onClick={reset}>Try again</button><Link className="button" href="/">Go home</Link></div></section>;
}
