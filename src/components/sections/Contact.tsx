"use client";

import { useRef, useState, type FormEvent } from "react";
import ContactSecurity from "@/components/utilities/ContactSecurity";
import MessageCelebration from "@/components/utilities/MessageCelebration";
import { contactError, type ContactField } from "@/lib/contact-validation";
import { FiArrowUpRight, FiMail } from "react-icons/fi";
import { contactLinks, portfolioContacts } from "@/data/portfolio";
import { pageShell, sectionHeading, sectionNumber, sectionSpacing } from "@/lib/styles";

const fieldStyle = "mt-2 min-h-11 w-full rounded-sm border border-line bg-transparent px-3 py-2 text-[16px] text-ink placeholder:text-muted";

export default function Contact() {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const inFlight = useRef(false);

  function validateField(field: HTMLInputElement | HTMLTextAreaElement) {
    if (!["name", "email", "message"].includes(field.name)) return;
    field.setCustomValidity(contactError(field.name as ContactField, field.value));
    field.setAttribute("aria-invalid", String(!field.validity.valid));
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach(validateField);
    setStatus("");
    setCelebrating(false);
    if (!form.reportValidity()) return;
    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !token) {
      setStatus("Complete the security check.");
      return;
    }
    const data = new FormData(form);
    inFlight.current = true;
    setSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.get("name"), email: data.get("email"), message: data.get("message"), website: data.get("website"), token }),
        signal: AbortSignal.timeout(30_000),
      });
      const result = await response.json();
      if (!response.ok || result.accepted !== true) {
        setStatus(typeof result.error === "string" ? result.error : "Message could not be sent. Try again later.");
        return;
      }
      form.reset();
      setCelebrating(true);
      setStatus("Message accepted for delivery. Thank you for reaching out.");
    } catch {
      setStatus("Delivery could not be confirmed. Try again later or use the email link below.");
    } finally {
      inFlight.current = false;
      setSending(false);
      setToken("");
      setResetKey(previous => previous + 1);
    }
  }

  return (
    <section id="connect" className={sectionSpacing} aria-labelledby="connect-title">
      <div className={pageShell}>
        <h2 id="connect-title" className={sectionHeading}><span className={sectionNumber}>06</span>Connect</h2>
        <p className="max-w-[56ch] text-[16px] text-muted">Have a project in mind, a question, or an idea to share? Leave a message and let’s start a conversation.</p>
        <form className="contact-form mt-7" onSubmit={sendMessage} noValidate onBlur={event => { if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) validateField(event.target); }} onInput={event => { if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) { event.target.setCustomValidity(""); event.target.removeAttribute("aria-invalid"); } }} aria-label="Contact Kenneth">
          <div hidden aria-hidden="true"><label htmlFor="contact-website">Website<input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></label></div>
          <div className="grid grid-cols-2 gap-5 mobile:grid-cols-1">
            <label className="text-[14px] font-medium" htmlFor="contact-name">Name<span aria-hidden="true">*</span><input className={fieldStyle} id="contact-name" name="name" placeholder="Your name" autoComplete="name" required minLength={2} maxLength={100} /></label>
            <label className="text-[14px] font-medium" htmlFor="contact-email">Email<span aria-hidden="true">*</span><input className={fieldStyle} id="contact-email" name="email" placeholder="Your email" type="email" autoComplete="email" required maxLength={254} /></label>
          </div>
          <label className="mt-5 block text-[14px] font-medium" htmlFor="contact-message">Message<span aria-hidden="true">*</span><textarea className={`${fieldStyle} min-h-36 resize-y`} id="contact-message" name="message" placeholder="Your message" rows={5} required minLength={10} maxLength={3000} /></label>
          <ContactSecurity onToken={setToken} resetKey={resetKey} />
          <div className="mt-4 flex justify-end">
            <button className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-sm border border-ink bg-ink px-5 py-2 text-[14px] font-medium text-paper hover:opacity-85" type="submit" disabled={sending} aria-busy={sending}><FiMail aria-hidden="true" />{sending ? "Sending…" : "Send message"}</button>
          </div>
          <p className={celebrating ? "sr-only" : "mt-3 text-[14px] text-muted"} role="status">{status}</p>
          {celebrating && <MessageCelebration />}
        </form>
        <nav className="contact-links mt-8 grid grid-cols-2 gap-x-7 mobile:grid-cols-1" aria-label="Contact links">
          {contactLinks.map(link => <a className={`flex min-h-14 min-w-0 items-center justify-between gap-4 border-b border-line py-3 text-[14px] text-muted hover:text-ink ${link.label === "Email" ? "col-span-full" : ""}`} key={link.label} href={link.href} target={link.label === "Email" ? undefined : "_blank"} rel={link.label === "Email" ? undefined : "noopener noreferrer"}><span className="min-w-0"><span className="block font-medium text-ink">{link.label}</span>{link.label === "Email" && <span className="mt-0.5 block wrap-anywhere text-[14px]">{portfolioContacts.email}</span>}</span><FiArrowUpRight className="size-4 shrink-0" aria-hidden="true" />{link.label !== "Email" && <span className="sr-only"> (opens in a new tab)</span>}</a>)}
        </nav>
      </div>
    </section>
  );
}
