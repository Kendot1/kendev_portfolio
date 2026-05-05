"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowDown, FiGithub, FiLinkedin } from "react-icons/fi";

/* ─── Magnetic hover effect for buttons ─── */
function MagneticButton({
  children, className = "", onClick, href, style,
}: {
  children: React.ReactNode; className?: string; onClick?: () => void; href?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const handleMove = (e: React.MouseEvent) => {
    const rect = ref.current!.getBoundingClientRect();
    setPos({
      x: (e.clientX - rect.left - rect.width / 2) * 0.15,
      y: (e.clientY - rect.top - rect.height / 2) * 0.15,
    });
  };
  const Tag = href ? "a" : "button";
  return (
    <motion.div
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 200, damping: 15 }}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos({ x: 0, y: 0 })}
    >
      <Tag
        ref={ref as never}
        className={className}
        style={style}
        onClick={onClick}
        {...(href ? { href, target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </Tag>
    </motion.div>
  );
}

/* ─── Animated rotating role text ─── */
function AnimatedRole() {
  const roles = ["Software Engineer", "AI Developer", "Full-Stack Builder"];
  const [currentRole, setCurrentRole] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRole((prev) => (prev + 1) % roles.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [roles.length]);

  return (
    <div className="relative h-[36px] sm:h-[40px] overflow-hidden">
      {roles.map((role, i) => (
        <motion.span
          key={role}
          className="absolute inset-0 text-xl sm:text-2xl font-medium font-display"
          style={{ color: "var(--color-accent)" }}
          initial={false}
          animate={{
            y: i === currentRole ? 0 : i < currentRole ? -40 : 40,
            opacity: i === currentRole ? 1 : 0,
          }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {role}
        </motion.span>
      ))}
    </div>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const nameChars = "Ken Artajo".split("");

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{
        background: "linear-gradient(160deg, var(--bg) 0%, #0d0d1a 30%, #111128 60%, var(--bg) 100%)",
      }}
    >
      {/* ── Background decorations ── */}

      {/* Subtle ambient glow — top right */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: 400,
          height: 400,
          top: "-5%",
          right: "-8%",
          background: "radial-gradient(circle, rgba(var(--accent-rgb), 0.04) 0%, transparent 70%)",
          filter: "blur(80px)",
        }}
      />

      {/* Subtle ambient glow — bottom left */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: 300,
          height: 300,
          bottom: "-8%",
          left: "-8%",
          background: "radial-gradient(circle, rgba(100, 80, 220, 0.03) 0%, transparent 70%)",
          filter: "blur(70px)",
        }}
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Noise texture */}
      <div
        className="absolute inset-0 opacity-[0.015] pointer-events-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* ── Main content ── */}
      <div className="relative z-10 max-w-content mx-auto px-6 md:px-10 lg:px-12 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-20 items-center min-h-[85vh]">
          {/* ── Left: Text Content ── */}
          <div className="order-2 lg:order-1">
            {/* Status badge */}
            <motion.div
              initial={reduce ? {} : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-3 px-4 py-2 rounded-full border mb-10"
              style={{
                background: "rgba(34, 197, 94, 0.05)",
                borderColor: "rgba(34, 197, 94, 0.2)",
              }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
              </span>
              <span
                className="text-[13px] font-mono"
                style={{ color: "#22C55E" }}
              >
                Available for opportunities
              </span>
            </motion.div>

            {/* Name */}
            <motion.h1
              className="text-5xl sm:text-6xl lg:text-[4.5rem] font-bold font-display tracking-tight leading-[1.05] mb-4"
              aria-label="Ken Artajo"
            >
              {nameChars.map((char, i) => (
                <motion.span
                  key={i}
                  className="inline-block"
                  style={{ color: "var(--text)" }}
                  initial={reduce ? {} : { opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.35 + i * 0.04,
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </motion.h1>

            {/* Animated rotating role */}
            <motion.div
              className="mb-8"
              initial={reduce ? {} : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <AnimatedRole />
            </motion.div>

            {/* Description */}
            <motion.p
              className="text-[17px] leading-[1.8] mb-12 max-w-lg"
              style={{ color: "var(--text-secondary)" }}
              initial={reduce ? {} : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85 }}
            >
              I build production systems that turn complexity into automation —
              from ML ensembles predicting commodity prices to AI pipelines that
              eliminate manual work.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              className="flex flex-wrap items-center gap-4 mb-14"
              initial={reduce ? {} : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 }}
            >
              <MagneticButton
                className="inline-flex items-center gap-2.5 px-8 py-4 font-medium text-[15px] rounded-xl text-white transition-all duration-300 hover:shadow-[0_8px_30px_rgba(92,107,255,0.3)]"
                style={{
                  background: "linear-gradient(135deg, var(--color-accent), var(--color-accent-hover))",
                }}
                onClick={() => scrollTo("projects")}
              >
                View My Work
                <FiArrowDown size={16} />
              </MagneticButton>

              <MagneticButton
                className="inline-flex items-center gap-2.5 px-8 py-4 font-medium text-[15px] rounded-xl border transition-all duration-300 hover:border-[rgba(92,107,255,0.3)]"
                style={{
                  borderColor: "var(--border-hover)",
                  color: "var(--text)",
                }}
                onClick={() => scrollTo("contact")}
              >
                Let&apos;s Talk
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: "var(--color-accent)" }}
                />
              </MagneticButton>
            </motion.div>

            {/* Social links */}
            <motion.div
              className="flex items-center gap-3"
              initial={reduce ? {} : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              {[
                { Icon: FiGithub, href: "https://github.com", label: "GitHub" },
                { Icon: FiLinkedin, href: "https://linkedin.com", label: "LinkedIn" },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-11 h-11 rounded-xl flex items-center justify-center border transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(92,107,255,0.3)]"
                  style={{
                    borderColor: "var(--border-hover)",
                    color: "var(--text-secondary)",
                    background: "rgba(255,255,255,0.02)",
                  }}
                >
                  <Icon size={17} />
                </a>
              ))}
              <div className="h-5 w-px mx-2" style={{ background: "var(--border)" }} />
              <span
                className="text-[12px] font-mono tracking-wide"
                style={{ color: "var(--text-muted)" }}
              >
                ken@example.dev
              </span>
            </motion.div>
          </div>

          {/* ── Right: Portrait ── */}
          <motion.div
            className="order-1 lg:order-2 flex justify-center lg:justify-end"
            initial={reduce ? {} : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative">
              {/* Background glow behind portrait */}
              <div
                className="absolute -inset-10 rounded-full"
                style={{
                  background: "radial-gradient(circle, rgba(var(--accent-rgb), 0.06), transparent 70%)",
                  filter: "blur(40px)",
                }}
              />

              {/* Corner accent marks */}
              <div
                className="absolute -top-2 -left-2 w-6 h-6"
                style={{
                  borderTop: "2px solid rgba(var(--accent-rgb), 0.4)",
                  borderLeft: "2px solid rgba(var(--accent-rgb), 0.4)",
                  borderRadius: "4px 0 0 0",
                }}
              />
              <div
                className="absolute -bottom-2 -right-2 w-6 h-6"
                style={{
                  borderBottom: "2px solid rgba(var(--accent-rgb), 0.4)",
                  borderRight: "2px solid rgba(var(--accent-rgb), 0.4)",
                  borderRadius: "0 0 4px 0",
                }}
              />

              {/* Main portrait */}
              <div
                className="relative w-[280px] sm:w-[320px] lg:w-[380px] aspect-square rounded-2xl overflow-hidden border-2 shadow-2xl"
                style={{
                  borderColor: "rgba(var(--accent-rgb), 0.12)",
                  boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/hero-portrait.png"
                  alt="Ken Artajo"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating status card */}
              <motion.div
                className="absolute -bottom-4 -left-6 px-4 py-3 rounded-xl border"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
                }}
                initial={reduce ? {} : { opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.0, duration: 0.6 }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs"
                    style={{
                      background: "rgba(var(--accent-rgb), 0.1)",
                      border: "1px solid rgba(var(--accent-rgb), 0.15)",
                    }}
                  >
                    🚀
                  </div>
                  <div>
                    <div
                      className="text-[11px] font-mono font-bold"
                      style={{ color: "var(--text)" }}
                    >
                      5+ Projects
                    </div>
                    <div
                      className="text-[10px] font-mono"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Shipped to production
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
        initial={reduce ? {} : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
      >
        <span className="text-[11px] font-mono tracking-widest uppercase text-accent">
          SCROLL
        </span>
        <motion.div
          className="w-5 h-8 rounded-full border flex justify-center pt-1.5"
          style={{ borderColor: "rgba(var(--accent-rgb), 0.3)" }}
        >
          <motion.div
            className="w-1 h-2 rounded-full"
            style={{ background: "var(--color-accent)" }}
            animate={{ y: [0, 8, 0], opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
