import Image from "next/image";
import { pageShell } from "@/lib/styles";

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
    <section id="github-history" className="section pt-2 pb-4 print:py-6" aria-label="GitHub contributions">
      <div className={pageShell}>
        <p className="github-caption mt-0 text-[12px] text-muted">{total !== null ? `${total.toLocaleString("en-US")} contributions in the last year` : "Contribution total temporarily unavailable"}</p>
        <a className="github-chart block overflow-x-auto px-0.5 py-1.5" href="https://github.com/Kendot1?tab=overview" target="_blank" rel="noopener noreferrer">
          <Image className="h-auto w-full min-w-[600px] dark:invert print:filter-none!" unoptimized src="https://ghchart.rshah.org/737373/Kendot1" alt="Kendot1's GitHub contribution calendar. View the full history on GitHub (opens in a new tab)." width={728} height={104} />
        </a>
        <div className="github-legend mt-2 flex items-center justify-end gap-2 text-[12px] text-muted" aria-label="Contribution activity: lighter squares mean fewer contributions, darker squares mean more">
          <span>Less</span>
          <span className="flex gap-1 [&>i]:size-[11px] [&>i]:rounded-[2px] [&>i]:border [&>i]:border-line" aria-hidden="true"><i className="bg-contribution-0" /><i className="bg-contribution-1" /><i className="bg-contribution-2" /><i className="bg-contribution-3" /><i className="bg-contribution-4" /></span>
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
