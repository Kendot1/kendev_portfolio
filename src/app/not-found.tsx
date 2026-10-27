import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
export default function NotFound() {
  return <section className="state-page page-shell"><p className="section-label">Page not found / 404</p><h1>A little off<br />the beaten path.</h1><p>This page doesn&apos;t exist, but there&apos;s plenty of work to explore.</p><Link className="button button-primary" href="/#work">Back to selected work <FiArrowUpRight aria-hidden="true" /></Link></section>;
}
