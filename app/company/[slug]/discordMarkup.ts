import type { Element, ElementContent, Root, Text } from "hast";
import type { Processor } from "unified";

const MENTION = /<([@#])!?(\d+)>/g;

/** Text set in by four spaces is code to Markdown, but not to Discord. */
export function noIndentedCode(this: Processor) {
  const data = this.data() as { micromarkExtensions?: object[] };
  (data.micromarkExtensions ??= []).push({ disable: { null: ["codeIndented"] } });
}

/** Discord's own file addresses lapse within a day, and it never showed them as words. */
const FILE_ADDRESS = /(?<!\]\()<?https:\/\/(?:cdn|media)\.discordapp\.(?:com|net)\/attachments\/[^\s<>)\]]+>?/g;

/**
 * Discord shows "**bold **" as bold, over a line break too; Markdown wants the space outside the
 * marks, and trips on invisible characters beside them. Code stays as written.
 */
export function tidyBold(content: string) {
  return content.split(/(```[\s\S]*?```|`[^`\n]*`)/).map((part, i) => i % 2 ? part : part
    .replace(FILE_ADDRESS, "")
    .replace(/[\u200B\u2060\uFEFF]/g, "")
    .replace(/(?<!\*)(\*{2,3})(?!\*)([ \t]*\n?[ \t]*)((?:[^*\n]|\n(?![ \t]*\n))+?)([ \t]*\n?[ \t]*)\1(?!\*)/g, "$2$1$3$1$4")
    .replace(/(?<![\w*\\])\*(?=[^\s*])([^*\n]+?)([ \t]+)\*(?!\*)/g, "*$1*$2")
    // "**Waste:**PMs" needs a gap for the marks to close.
    .replace(/(\*\*[^*\n]*[^\s\w*]\*\*)(?=[\p{L}\p{N}])/gu, "$1 ")).join("");
}

// Discord stores mentions as IDs. Collect them so the page can look up names.
export function mentionIds(contents: string[]) {
  const users = new Set<string>();
  const channels = new Set<string>();
  for (const content of contents) {
    for (const [, prefix, id] of content.matchAll(MENTION)) {
      (prefix === "@" ? users : channels).add(id);
    }
  }
  return { users: [...users], channels: [...channels] };
}

function emoji(animated: string, name: string, id: string): Element {
  const url = `https://cdn.discordapp.com/emojis/${id}`;
  const still = `${url}.png?size=48`;
  const children: Element[] = [];
  if (animated) {
    children.push({
      type: "element",
      tagName: "source",
      properties: { media: "(prefers-reduced-motion: reduce)", srcSet: still },
      children: [],
    });
  }
  children.push({
    type: "element",
    tagName: "img",
    properties: {
      src: animated ? `${url}.gif?size=48` : still,
      alt: name,
      width: 16,
      height: 16,
      loading: "lazy",
    },
    children: [],
  });
  return { type: "element", tagName: "picture", properties: {}, children };
}

function inline(text: Text, labels: Record<string, string>): ElementContent[] {
  const token = /<(?:(a?):(\w+):(\d+)|([@#])!?(\d+))>/g;
  const parts: ElementContent[] = [];
  let start = 0;
  for (const match of text.value.matchAll(token)) {
    const [raw, animated, name, emojiId, prefix, id] = match;
    if (match.index > start) {
      parts.push({ type: "text", value: text.value.slice(start, match.index) });
    }
    if (emojiId) {
      parts.push(emoji(animated, name, emojiId));
    } else {
      const label = labels[prefix + id] ?? (prefix === "#" ? "channel" : "member");
      parts.push({
        type: "element",
        tagName: "mark",
        properties: {},
        children: [{ type: "text", value: prefix + label }],
      });
    }
    start = match.index + raw.length;
  }
  if (!start) return [text];
  if (start < text.value.length) parts.push({ type: "text", value: text.value.slice(start) });
  return parts;
}

// Work on parsed text only, leaving code, URLs and the original message intact.
// labels maps "@id" and "#id" to the names shown.
export function discordMarkup(labels: Record<string, string> = {}) {
  return (tree: Root, file: { value: unknown }) => {
    const source = String(file.value);
    function format(node: Element) {
      if (node.tagName === "code" || node.tagName === "pre") return;
      const first = node.children[0];
      if (node.tagName === "p" && first?.type === "text" && first.value.startsWith("-# ")) {
        first.value = first.value.slice(3);
        node.tagName = "small";
      }
      if (node.tagName === "strong" && source.startsWith("__", node.position?.start.offset)) {
        node.tagName = "u";
      }
      node.children = node.children.flatMap((child): ElementContent[] => {
        if (child.type === "text") return inline(child, labels);
        if (child.type === "element") format(child);
        return [child];
      });
    }
    for (const child of tree.children) {
      if (child.type === "element") format(child);
    }
  };
}

const ATTACHMENT = /\battachment\s*#(\d+)\b/i;

function textOf(node: ElementContent): string {
  if (node.type === "text") return node.value;
  return node.type === "element" ? node.children.map(textOf).join("") : "";
}

// Attachments the author points to in the text ("video attachment #2"), zero-based.
export function referencedAttachments(content: string, available: number[]) {
  const found = new Set<number>();
  for (const [, n] of content.matchAll(new RegExp(ATTACHMENT, "gi"))) {
    if (available.includes(Number(n) - 1)) found.add(Number(n) - 1);
  }
  return found;
}

// Places a slot for the attachment right after the line that names it.
export function attachmentSlots(available: number[]) {
  return (tree: Root) => {
    const used = new Set<number>();
    tree.children = tree.children.flatMap((child) => {
      if (child.type !== "element" || !/^(h[1-6]|p)$/.test(child.tagName)) return [child];
      const n = Number(textOf(child).match(ATTACHMENT)?.[1]) - 1;
      if (!available.includes(n) || used.has(n)) return [child];
      used.add(n);
      const slot: Element = { type: "element", tagName: "figure", properties: { dataAttachment: String(n) }, children: [] };
      return [child, slot];
    });
  };
}
