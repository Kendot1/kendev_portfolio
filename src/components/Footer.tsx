"use client";

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)" }}>
      <div className="max-w-content mx-auto px-6 md:px-10 lg:px-12 py-12">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-accent text-white font-bold text-xs">K</div>
            <span className="text-sm font-semibold font-display">Ken<span className="text-accent">.dev</span></span>
          </div>
          <p className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
            © {new Date().getFullYear()} Ken Artajo. Built with Next.js & Framer Motion.
          </p>
        </div>
      </div>
    </footer>
  );
}
