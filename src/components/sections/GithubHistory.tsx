import Image from "next/image";
import styles from "@/styles/GithubHistory.module.css";

export default async function GithubHistory() {
  let total: number | null = null;
  try {
    const response = await fetch("https://github-contributions-api.jogruber.de/v4/Kendot1?y=last", { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    if (response.ok) {
      const data = await response.json();
      if (Number.isInteger(data.total?.lastYear) && data.total.lastYear >= 0) total = data.total.lastYear;
    }
  } catch {
    // Keep the calendar available if the contribution-count service is offline.
  }
  return (
    <section id="github-history" className={`section ${styles.section}`} aria-label="GitHub contributions">
      <div className="page-shell">
        <p className={styles.caption}>{total !== null ? `${total.toLocaleString("en-US")} contributions in the last year` : "Contribution total temporarily unavailable"}</p>
        <a className={styles.chart} href="https://github.com/Kendot1?tab=overview" target="_blank" rel="noopener noreferrer">
          <Image unoptimized src="https://ghchart.rshah.org/737373/Kendot1" alt="Kendot1's GitHub contribution calendar. View the full history on GitHub (opens in a new tab)." width={728} height={104} />
        </a>
        <div className={styles.legend} aria-label="Contribution activity: lighter squares mean fewer contributions, darker squares mean more">
          <span>Less</span>
          <span className={styles.scale} aria-hidden="true"><i /><i /><i /><i /><i /></span>
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
