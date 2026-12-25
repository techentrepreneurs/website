import { blocks, capital, plainText, sentenceCase, shorten } from "./postText";

/**
 * A builder's project as their own first posts describe it, for builders whose channel has no
 * company record yet. A record, once it exists, always wins (see builders.ts).
 */
export function describeProject(channel: string, posts: string[]) {
  const name = projectName(channel, posts);
  return { name, description: ownWords(name, posts), website: ownWebsite(channel, posts) };
}

const letters = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

/** The channel's name as its builder writes it: "acme-io" is "acme.io", "acmeplan" is "AcmePlan". */
function projectName(channel: string, posts: string[]) {
  const pattern = [...letters(channel)].join("[ ._-]?");
  const counts = new Map<string, number>();
  if (pattern) {
    const text = posts.flatMap((post) => post.split("\n").map(plainText)).join("\n");
    for (const [match] of text.matchAll(new RegExp(`(?<![\\w@/.])${pattern}(?![\\w])`, "gi"))) {
      counts.set(match, (counts.get(match) ?? 0) + 1);
    }
  }
  const styled = [...counts].filter(([match]) => match !== match.toLowerCase() || /[^a-z0-9]/.test(match));
  const [best] = styled.sort((a, b) => b[1] - a[1])[0] ?? [];
  return best ?? channel.split(/[-_]+/).map(capital).join(" ");
}

function ownWords(name: string, posts: string[]) {
  const n = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const end = "(?=[.!?](?:\\s|$)|$)";
  const patterns = [
    // "Acme: an inbox for small teams"
    new RegExp(`^${n}\\s*(?:[:.|]| -|,)\\s+(?!.*\\bupdates?\\b)(.{12,110}?)${end}`, "i"),
    // "I'm building Acme, a tool that makes ads for shops."
    new RegExp(`\\b${n}(?: \\w+)?, (an? .{12,}?)${end}`, "i"),
    new RegExp(`\\b${n} is (an? .{12,}?)${end}`, "i"),
    new RegExp(`\\b(?:we are|we're|i'm|i am) building (an? .{12,}?)${end}`, "i"),
    new RegExp(`^${n} ((?:helps|lets|turns|gives|finds|makes) .{12,}?)${end}`, "i"),
    new RegExp(`^(helps? (?:teams|people|companies|businesses|founders) .{12,}?)${end}`, "i"),
    new RegExp(`\\bat ${n}, we(?:'re| are) (.{12,}?)${end}`, "i"),
  ];
  const lines = posts.map((post) => blocks(post).map(({ text }) => text.replace(/[‘’]/g, "'")));
  // The clearest way of saying it wins, wherever in the first posts it is.
  for (const pattern of patterns) {
    for (const line of lines.flat()) {
      const found = line.match(pattern)?.[1];
      if (found) return shorten(capital(sentenceCase(found.trim())), 220);
    }
  }
  return "";
}

/** The first link in the builder's posts whose address carries the project's name. */
function ownWebsite(channel: string, posts: string[]) {
  const key = letters(channel);
  for (const [link] of posts.join("\n").matchAll(/https?:\/\/[^\s)>\]*"',]+/g)) {
    try {
      const { hostname, host } = new URL(link);
      if (key.length > 3 && letters(hostname).includes(key)) return `https://${host}`;
    } catch { /* not a link after all */ }
  }
  return "";
}

/** "!! | Ana | Acme | !!" is Ana: people put their project beside their name. */
export function personName(display: string, project: string) {
  // "Ana at acme.com" is Ana.
  const parts = display.normalize("NFKC").replace(/\s+(?:at|@)\s+\S+\.\w+$/i, "").split(/\s*\|\s*/)
    .map((part) => part.replace(/^[^\p{L}\p{N}]+/u, "").replace(/[^\p{L}\p{N}.)]+$/u, "").trim())
    .filter((part) => part && letters(part) !== letters(project));
  return parts.find((part) => part.length > 2) ?? parts[0] ?? display.trim();
}
