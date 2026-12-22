/** One line of a credits caption. Lines without a "Role : Name" shape have no role. */
export type CreditLine = { role: string | null; name: string };

/** A run of text, or an Instagram handle when `handle` is set. */
export type CreditPart = { text: string; handle?: string };

// The colon of "https://" does not separate a role from a name.
const ROLE = /^([^:：]+?)\s*[:：](?!\/\/)\s*(.*)$/;

// Up to 30 letters, digits, underscores, or full stops, not ending in a full stop.
// The lookbehind keeps email addresses out.
const HANDLE = /(?<![\w.@])@([A-Za-z0-9_](?:[A-Za-z0-9_.]{0,28}[A-Za-z0-9_])?)/g;

/** Reads a caption the way it is written on Instagram: blank lines separate groups. */
export function parseCredits(caption: string): CreditLine[][] {
  return caption
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((group) => group.split("\n").map((line) => line.trim()).filter(Boolean).map(parseLine))
    .filter((group) => group.length > 0);
}

function parseLine(line: string): CreditLine {
  const match = ROLE.exec(line);
  return match ? { role: match[1], name: match[2] } : { role: null, name: line };
}

export function splitHandles(text: string): CreditPart[] {
  const matches = [...text.matchAll(HANDLE)];
  const parts = matches.flatMap((match, index) => {
    const previous = matches[index - 1];
    const start = previous ? previous.index + previous[0].length : 0;
    return [{ text: text.slice(start, match.index) }, { text: match[0], handle: match[1] }];
  });
  const last = matches.at(-1);
  return [...parts, { text: text.slice(last ? last.index + last[0].length : 0) }].filter((part) => part.text);
}

export const instagramUrl = (handle: string) => `https://www.instagram.com/${handle}/`;
