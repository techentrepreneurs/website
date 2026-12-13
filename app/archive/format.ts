const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const day = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const heading = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** "Jun 2024 to Mar 2025", or one month when it all happened in one. */
export function period(first: string | null, last: string | null) {
  if (!first || !last) return "";
  const [a, b] = [month.format(new Date(first)), month.format(new Date(last))];
  return a === b ? a : `${a} to ${b}`;
}

export const dayLabel = (iso: string) => day.format(new Date(iso));
export const monthLabel = (iso: string) => heading.format(new Date(iso));

export function fileUrl(key: string) {
  return `/archive/file/${key.split("/").map(encodeURIComponent).join("/")}`;
}

export function size(bytes: number) {
  return bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;
}

/** Discord keeps single line breaks; Markdown folds them. Keep them, except inside code blocks. */
export function keepLineBreaks(text: string) {
  return text
    .split(/(```[\s\S]*?```)/g)
    .map((part, i) => (i % 2 ? part : part.replace(/([^\n])\n(?!\n)/g, "$1  \n")))
    .join("");
}
