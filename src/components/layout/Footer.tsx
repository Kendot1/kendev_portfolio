import Link from "next/link";
import { pageShell } from "@/lib/styles";

export default function Footer() {
  return <footer className="site-footer ml-[var(--rail)] pt-9 pb-[54px] tablet:ml-0 print:m-0"><div className={`${pageShell} footer-row flex items-center justify-between gap-5 text-[12px] text-muted`}><p>Kenneth Bitun</p><p className="mobile:hidden">Design &amp; development</p><Link className="flex min-h-11 items-center" href="/#home">Back to top ↑</Link></div></footer>;
}

