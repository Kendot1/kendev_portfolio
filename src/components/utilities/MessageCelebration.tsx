import styles from "@/styles/message-celebration.module.css";

export default function MessageCelebration() {
  return <div className="mt-4 flex items-center gap-4" data-message-celebration>
    <div className={styles.scene} aria-hidden="true">
      <span className={`${styles.spark} ${styles.one}`} />
      <span className={`${styles.spark} ${styles.two}`} />
      <span className={`${styles.spark} ${styles.three}`} />
      <svg className={styles.envelope} width="72" height="64" viewBox="0 0 72 64" fill="none">
        <path d="M12 23 36 8 60 23" fill="var(--active-surface)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <rect x="19" y="15" width="34" height="32" rx="3" fill="var(--paper)" stroke="currentColor" strokeWidth="2" />
        <path d="m32 26 3 3 6-7" stroke="var(--focus)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="11" y="26" width="50" height="30" rx="5" fill="var(--active-surface)" stroke="currentColor" strokeWidth="2" />
        <path d="m12 28 24 14 24-14" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="29" cy="44" r="1.5" fill="currentColor" /><circle cx="43" cy="44" r="1.5" fill="currentColor" />
        <path d="M33 48q3 4 6 0" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </div>
    <div className="min-w-0"><p className="text-[16px] font-medium text-ink">A little hello, on its way.</p><p className="mt-1 text-[13px] text-muted">Accepted for delivery. Thanks for reaching out!</p></div>
  </div>;
}
