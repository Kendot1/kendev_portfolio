import { contactLinks } from "@/data/portfolio";
export default function Contact() {
  return <section id="contact" className="section contact-section" aria-labelledby="contact-title"><div className="page-shell contact-layout"><div><p className="section-number">04 / Contact</p><h2 id="contact-title">Have an idea?<br />Let&apos;s connect.</h2><p>For thoughtful interfaces, useful software, and the conversations that bring them together.</p></div><div className="contact-links"><p>Find me online</p>{contactLinks.map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>)}</div></div></section>;
}

