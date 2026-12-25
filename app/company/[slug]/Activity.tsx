import type { Project } from "@/lib/hifi/builders";

export function month(date: string) {
  return new Date(date).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

/** Posted in the last 90 days. */
export const posting = ({ latest }: Pick<Project, "latest">) => Date.now() - Date.parse(latest) < 90 * 86_400_000;

/** "34 updates since Sep 2024" while a builder keeps posting; "9 updates, Aug 2025 to Nov 2025" once they stop. */
export function history({ updates, started, latest }: Pick<Project, "updates" | "started" | "latest">) {
  if (updates < 2) return `First update in ${month(latest)}`;
  if (posting({ latest })) return `${updates} updates since ${month(started)}`;
  return month(started) === month(latest)
    ? `${updates} updates in ${month(latest)}`
    : `${updates} updates, ${month(started)} to ${month(latest)}`;
}

/** One bar a month for the last twelve months. Decoration beside the count it draws. */
export function Activity({ monthly }: { monthly: number[] }) {
  const peak = Math.max(3, ...monthly);
  const bars = monthly.map((count, i) =>
    count ? `M${2 + i * 6} 24v-${Math.round(21 * count / peak)}` : ""
  ).join("");
  return (
    <svg width="70" height="26" viewBox="0 0 70 26" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
      <path d="M2 24H69" strokeDasharray=".01 5.99" opacity=".24" />
      <path d={bars} />
    </svg>
  );
}
