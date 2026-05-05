"use client";

import { useState, useRef, FormEvent } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { FiMail, FiSend, FiCheck, FiGithub, FiLinkedin, FiCopy } from "react-icons/fi";
import toast from "react-hot-toast";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.email.trim()) e.email = "Required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!form.message.trim()) e.message = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
    toast.success("Message sent! (Demo mode)");
    setTimeout(() => { setSubmitted(false); setForm({ name: "", email: "", message: "" }); }, 3000);
  };

  const copyEmail = () => {
    navigator.clipboard.writeText("ken@example.dev");
    setCopied(true);
    toast.success("Email copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" style={{ background: "var(--bg-alt)" }}>
      <div ref={ref} className="max-w-content mx-auto px-6 md:px-10 lg:px-12 py-24 md:py-36 lg:py-40">
        {/* Header */}
        <motion.div className="mb-16" initial={reduce ? {} : { opacity: 0, y: 32 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          <span className="block mb-4 text-xs font-mono font-medium tracking-[0.1em] uppercase text-accent">Contact</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display tracking-tight mb-5">
            Let&apos;s <span style={{ background: "linear-gradient(135deg, var(--text) 0%, var(--color-accent) 60%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>connect</span>
          </h2>
          <p className="text-[17px] leading-relaxed max-w-xl" style={{ color: "var(--text-secondary)" }}>Have a project in mind or just want to chat? I&apos;m always open.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Left */}
          <motion.div initial={reduce ? {} : { opacity: 0, x: -16 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.15, duration: 0.6 }}>
            <div className="rounded-2xl p-8 lg:p-10 border mb-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(var(--accent-rgb), 0.08)", border: "1px solid rgba(var(--accent-rgb), 0.12)" }}>
                  <FiMail size={20} className="text-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Email me directly</h3>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>Usually respond within 24h</p>
                </div>
              </div>
              <button onClick={copyEmail} className="w-full flex items-center justify-between px-5 py-4 rounded-lg border transition-all" style={{ background: "var(--bg-alt)", borderColor: "var(--border)" }}>
                <span className="text-[15px] font-mono">ken@example.dev</span>
                {copied ? <FiCheck size={16} className="text-success" /> : <FiCopy size={16} style={{ color: "var(--text-muted)" }} />}
              </button>
            </div>

            {/* Small social icons */}
            <div className="flex items-center gap-3">
              {[
                { Icon: FiGithub, href: "https://github.com", label: "GitHub" },
                { Icon: FiLinkedin, href: "https://linkedin.com", label: "LinkedIn" },
                { Icon: FiMail, href: "mailto:ken@example.dev", label: "Email" },
              ].map(({ Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="w-11 h-11 rounded-lg flex items-center justify-center border transition-all hover:-translate-y-1"
                  style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-secondary)" }}
                >
                  <Icon size={18} />
                </a>
              ))}
              <div className="h-5 w-px mx-1" style={{ background: "var(--border)" }} />
              <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>Find me anywhere</span>
            </div>
          </motion.div>

          {/* Right — Form */}
          <motion.div initial={reduce ? {} : { opacity: 0, x: 16 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.25, duration: 0.6 }}>
            <form onSubmit={handleSubmit} className="rounded-2xl p-8 lg:p-10 border space-y-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              {[
                { id: "name", label: "Name", type: "text", placeholder: "Your name" },
                { id: "email", label: "Email", type: "email", placeholder: "you@company.com" },
              ].map(({ id, label, type, placeholder }) => (
                <div key={id}>
                  <label htmlFor={`contact-${id}`} className="block mb-3 text-[13px] font-mono font-medium">{label}</label>
                  <input id={`contact-${id}`} type={type} value={form[id as keyof typeof form]} onChange={(e) => setForm((f) => ({ ...f, [id]: e.target.value }))}
                    className="w-full px-5 py-3.5 rounded-lg border text-[15px] font-body outline-none transition-colors focus:border-accent"
                    style={{ background: "var(--bg-alt)", borderColor: errors[id] ? "var(--color-error)" : "var(--border)", color: "var(--text)" }}
                    placeholder={placeholder}
                  />
                  {errors[id] && <p className="text-xs mt-2 text-error">{errors[id]}</p>}
                </div>
              ))}
              <div>
                <label htmlFor="contact-message" className="block mb-3 text-[13px] font-mono font-medium">Message</label>
                <textarea id="contact-message" value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  className="w-full px-5 py-3.5 rounded-lg border text-[15px] font-body min-h-[160px] resize-none outline-none transition-colors focus:border-accent"
                  style={{ background: "var(--bg-alt)", borderColor: errors.message ? "var(--color-error)" : "var(--border)", color: "var(--text)" }}
                  placeholder="Tell me about your project..."
                />
                {errors.message && <p className="text-xs mt-2 text-error">{errors.message}</p>}
              </div>
              <motion.button type="submit" disabled={submitted} whileHover={reduce ? {} : { y: -2 }} whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-accent text-white font-medium text-[15px] rounded-md transition-transform disabled:opacity-60"
              >
                {submitted ? <><FiCheck size={16} /> Sent!</> : <><FiSend size={16} /> Send Message</>}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
