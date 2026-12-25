/** Turns a Discord post into the few plain words a card can show. No server code: safe to test on its own. */

export type Block = { kind: "heading" | "bullet" | "text"; text: string };

export function plainText(line: string) {
  return line
    .normalize("NFKC")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<(?:[@#:/]|a:|t:)[^>]+>|@(?:everyone|here)\b/g, "")
    .replace(/<?(?:https?:\/\/|www\.)[^\s>)]+>?/gi, "")
    .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu, "")
    .replace(/^\s*(?:#{1,6}|-#|>+|[-+*•]|\d+[.)])\s+/g, "")
    .replace(/[*~|`]|__|(?<!\w)_|_(?!\w)/g, "")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/\(\s*\)|\s+([.,!?:])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function shorten(value: string, limit: number) {
  if (value.length <= limit) return value;
  return value.slice(0, limit).replace(/\s+\S*$/, "").replace(/[\s,;:.]+$/, "") + "…";
}

export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Honest And Nearly-Impossible-To-Game Assessments" in sentence case; names and initials stay. */
export function sentenceCase(text: string) {
  const words = text.split(" ");
  if (words.length < 4 || words.filter((word) => /^[\p{Lu}\d]/u.test(word)).length < words.length * 0.8) return text;
  return words
    .map((word, i) => (/^\p{Lu}[\p{Ll}'’]*(?:-\p{Lu}[\p{Ll}'’]*)*[,.]?$/u.test(word) && i ? word.toLowerCase() : word))
    .map((word, i) => (i ? word : word.replace(/-(\p{Lu})(?=\p{Ll})/gu, (_, letter) => "-" + letter.toLowerCase())))
    .join(" ");
}

/** A description's opening, as much as fits, ended where a clause ends rather than mid-thought. */
export function opening(description: string, limit = 120) {
  const [sentence] = plainText(description).split(/[.!?](?:\s|$)|;\s/);
  if (sentence.length <= limit) return sentence;
  const clause = /,? (?:that|which|who|where|by|before|with|without|using|while|through|via|allowing|enabling|offering|including|focused|showing|operating|inside|from|across)\b|\s\(|,\s/g;
  const cuts = [...sentence.matchAll(clause)].filter(({ index }) => index >= 24 && index <= limit);
  // A sentence cut inside "docs, chat, tasks, calendars" says there is more; one cut at a clause is whole.
  const inList = ({ 0: word, index }: RegExpExecArray) =>
    /^,\s$/.test(word) && !/^(?:\w+ing\b(?!,)|(?:an?|the) )/.test(sentence.slice(index + 2)) && index + " and more".length <= limit;
  const cut = cuts.filter((at) => at[0] !== ", " || inList(at) || /^(?:\w+ing|an?|the) /.test(sentence.slice(at.index + 2))).at(-1);
  if (!cut) {
    const and = sentence.lastIndexOf(" and ", limit);
    return and > 40 ? sentence.slice(0, and) : shorten(sentence, limit);
  }
  let line = sentence.slice(0, cut.index);
  const open = line.lastIndexOf("(");
  if (open > line.lastIndexOf(")")) line = line.slice(0, open).trim();
  else if (inList(cut)) {
    // "transparent, real-time development" is no list: go back to the phrase before it.
    const bare = line.replace(/,? (?:by|with) \w+ing \w+$/, "");
    // One thing named is a whole thought; two or more in a row are a list that goes on.
    const list = line.split(/ (?:that|to|on|for|with|by|of) /).at(-1)!;
    line = bare === line && list.includes(", ") && !/, (?:and|or) [^,]+$/.test(line) ? line + " and more" : bare;
  }
  return line
    // "a platform that allows small teams" needs the rest of its sentence: stop before "that".
    .replace(/,? (?:that|which|where) (?:allows?|enables?|connects)\b(?!.* (?:to|and) ).*$/, "")
    // So does "a platform that turns notes" without its "into".
    .replace(/ that (?:turns|converts|transforms)\b(?!.* into ).*$/, "")
    .replace(/,? (?:designed|caused|operating|and|or)$/, "");
}

const RELATIVE = /\b(?:mother|mom|mum|father|dad|wife|husband|spouse|girlfriend|boyfriend|fianc\w+|brother|sister|son|daughter|baby|grand(?:ma|pa|mother|father|parents?)|uncle|aunt|cousin|(?:my|our|his|her) (?:\w+ )?(?:partner|parents?|child(?:ren)?|kids?|friend|family|co-?founder|teammate))\b/i;
const HEALTH = /\b(?:cancer\w*|tumou?rs?|chemo\w*|diagnosed|surger(?:y|ies)|hospitali[sz]ed|in (?:the )?hospital|illness|(?:very|seriously|critically|terminally) ill|health (?:issues?|problems?|scares?|conditions?)|medical (?:issues?|emergency|condition)|pregnan\w+|miscarr\w+|had a stroke|heart attack|dementia|alzheimer\w*|passed away|hospice|coma)\b/i;

/**
 * A post without the paragraphs that tell of someone else's health. A builder may write about
 * their own; a relative never agreed to be on this site. Nobody's words are changed.
 */
export function withoutOthersHealth(content: string) {
  const parts = content.split(/((?:\r?\n[ \t]*){2,})/);
  const about = (text: string) => HEALTH.test(text) && RELATIVE.test(text);
  // Once a relative has come up, "she starts treatment" further down is about them too.
  if (!parts.some(about)) return content;
  const kept: string[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    if (HEALTH.test(parts[i])) {
      // Nor does a heading above it stand alone, unless it is the post's own title.
      if (kept.length > 1 && /^#{1,6} [^\n]*$/.test(kept.at(-1) ?? "")) kept.pop();
    } else kept.push(parts[i]);
  }
  return kept.join("\n\n").trim();
}

export function blocks(content: string): Block[] {
  return content
    .replace(/```[\s\S]*?```/g, "")
    // "Website: https://…" says nothing once the address is gone.
    .replace(/^[^\n:]{1,40}:[*_ \t]*\n?[ \t]*<?(?:https?:\/\/|www\.)\S+[ \t]*$/gim, "")
    .split(/\r?\n/)
    .flatMap((raw): Block[] => {
      const line = raw.trim();
      // Discord's small print, and rules between sections.
      if (/^(?:-#\s|[-*_]{3,}$)/.test(line)) return [];
      const text = plainText(line);
      if (!/[\p{L}\p{N}]/u.test(text)) return [];
      if (/^#{1,6}\s/.test(line) || /^(?:__)?\*\*[^*]+\*\*(?:__)?:?$/.test(line)) return [{ kind: "heading", text }];
      return [{ kind: /^(?:[-+*•]|\d+[.)])\s/.test(line) ? "bullet" : "text", text }];
    });
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MONTHS = "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";
/** Words that only say "this is an update": "Build Log #006 @ Acme", "November update". */
const LABEL = new RegExp(
  `\\b(?:${MONTHS}|updates?|builders?|builds?|logs?|dev|product|progress|project|(?:bi-?)?(?:weekly|monthly)|daily|recent|first|second|third|v?\\d+(?:\\.\\d+)+|time|alright|quick|little|last|past|\\d*(?:st|nd|rd|th)?|days?|weeks?|months?|dated|post|meet|introducing|links?|a|an|the|my|from|for|of|at|on)\\b`,
  "gi",
);
// "Hey, I'm Ana, and I'm building Acme" is one sentence: it keeps its opening.
const GREETING = /^(?:hey|hi|hello|yo|gm|good (?:morning|evening))\b(?!,? i(?:'|’| a)m \w+, and\b)[^,]{0,50}?(?:[.!:,](?=\s|$)(?! (?:and|but|so)\b)|$)\s*/i;
const SMALL_TALK = /\bsince (?:my|our|the) last (?:post|update)\b|^(?:(?:just )?an? )?(?:quick|short|little|small)\b.{0,30}\b(?:update|one)\b|^links?:|^tl;?dr:?$/i;
/** Headings that name a part of the post rather than its news. */
const SECTION = /^(?:what|where|why|how|who)\b.{0,32}$|^(?:the|our|my) \w+$|\b(?:next|overview|summary|problem|solution|features?|goals?|progress|status|stack|thesis)\b.{0,12}$/i;

/** The line without its label: "Acme: November update" gives "", "Builder Update #2, The Team" gives "The Team". */
function withoutLabel(text: string, name: string) {
  const project = new RegExp(escape(name), "gi");
  const isLabel = (part: string) => !/[\p{L}\p{N}]/u.test(part.replace(project, "").replace(LABEL, ""));
  if (isLabel(text)) return "";
  const cut = text.match(/^(.{2,60}?)(?:[:.|]| -|,)\s+(.+)$/);
  return cut && isLabel(cut[1]) ? cut[2] : text;
}

const firstSentence = (text: string) => text.match(/^.{12,}?[.!?](?=\s|$)/)?.[0] ?? text;

/** What a post says, in its own words: its news as a title, then the words that follow. */
export function digest(content: string, name: string, limit = 380) {
  const all = blocks(content)
    .map((block) => ({ ...block, text: block.text.replace(GREETING, "") }))
    .filter(({ text }) => text);
  const news = (from: number, only?: Block["kind"]) => {
    for (let at = from; at < all.length; at++) {
      const { kind, text } = all[at];
      if ((only && kind !== only) || SMALL_TALK.test(text)) continue;
      const line = withoutLabel(text, name);
      if (line.length >= 6 && !(kind === "heading" && SECTION.test(line))) return { at, line };
    }
  };
  // A real headline near the top beats the sentence before it.
  const heading = news(0, "heading");
  const first = all.findIndex(({ kind }) => kind !== "heading");
  const pick = heading && heading.at < 4 ? heading : news(0) ?? (first < 0 ? null : { at: first, line: all[first].text });
  if (!pick) return { title: "", excerpt: [] };
  const whole = all[pick.at].kind === "heading" ? pick.line : firstSentence(pick.line);
  const lead = whole.replace(/^(?:and|but|so),? /i, "");
  const left = pick.line.slice(whole.length).trim();
  const rest = [...(left ? [{ kind: "text" as const, text: capital(left) }] : []), ...all.slice(pick.at + 1)];

  const excerpt: Block[] = [];
  let used = 0;
  for (const block of rest) {
    if (used >= limit) break;
    const text = shorten(block.text, limit - used + 40);
    excerpt.push({ ...block, text: capital(text) });
    used += text.length;
  }
  while (excerpt.at(-1)?.kind === "heading") excerpt.pop();
  return { title: capital(lead.replace(/[.:]$/, "")), excerpt };
}

/** A post in one line for a list: its news, and the sentence after it when the news alone says little. */
export function summary(content: string, name: string, line: string) {
  const { title, excerpt } = digest(content, name);
  const next = firstSentence(excerpt.find(({ kind, text }) => kind !== "bullet" && text.length > 24)?.text ?? "").replace(/^(?:and|but|so),? /i, "");
  const same = title.toLowerCase().replace(/^an? /, "") === line.toLowerCase().replace(/^an? /, "");
  const text = same || !title ? capital(next) : title.length < 32 && next && !/[!?]$/.test(title) ? `${title}. ${capital(next)}` : title;
  return shorten(text, 90);
}

/** The builder says work has stopped, near the top of their latest post. */
export function saysPaused(content: string, name: string) {
  return new RegExp(
    `\\b(?:work|development|the project|everything|${escape(name)})\\b[^.!?\\n]{0,40}\\b(?:paused|pausing|on hold|on hiatus|shutting down|shut down)\\b`, "i",
  ).test(content.slice(0, 400));
}

/**
 * Posts that stay on the builder's own page rather than the home page: news of a pause, an
 * illness or an exit, language not everyone wants in a window, and test posts.
 */
export function keepOffHome(content: string) {
  return /\b(?:on hold|(?:is|are|was) paused|pausing|hiatus|health issues?|passed away|funeral|shutting (?:it |this )?down|(?:take|taking) over the project|(?:sell|selling|acquiring) (?:it|the project|the company))\b/i.test(content)
    || /^\W*(?:fuck|shit|cunt)|\b(?:cunt|nigg\w+|fag\w*|retard\w*)\b/i.test(content)
    || /^\W*(?:test(?:ing)?(?: post| message)?|hello world)[\s\d!.]*$/i.test(content);
}
