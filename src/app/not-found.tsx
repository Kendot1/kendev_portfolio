import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { pageShell } from "@/lib/styles";

export default function NotFound() {
  return (
    <section className={`state-page min-h-[65vh] py-20 ${pageShell}`}>
      <p className="section-label my-6">Page not found / 404</p>
      <h1 className="text-[36px] leading-[1.15] font-medium tracking-[-0.055em]">A little off<br />the beaten path.</h1>
      <p className="my-6">This page doesn&apos;t exist, but there&apos;s plenty of work to explore.</p>
      <Link className="button button-primary" href="/#work">Back to selected work <FiArrowUpRight aria-hidden="true" /></Link>
    </section>
  );
}
