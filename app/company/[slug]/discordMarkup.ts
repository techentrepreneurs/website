import type { Element, ElementContent, Root, Text } from "hast";

// Discord sends IDs, not the mention labels. These are the display names and
// channel handles verified for the published posts, without extra page queries.
const mentions: Record<string, string> = {
  "@1287939828511412285": "Jonathan",
  "@115123178946297856": ".Hector",
  "@1312948198469275648": "pipu",
  "@1460001070070759437": "HJB",
  "#1362244018213359686": "do-this-task-ai",
  "#1369682208264163479": "frame-kit",
};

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

function inline(text: Text): ElementContent[] {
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
      const label = mentions[prefix + id] ?? (prefix === "#" ? "unknown-channel" : "unknown-user");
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
export function discordMarkup() {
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
        if (child.type === "text") return inline(child);
        if (child.type === "element") format(child);
        return [child];
      });
    }
    for (const child of tree.children) {
      if (child.type === "element") format(child);
    }
  };
}
