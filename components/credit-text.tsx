import { instagramUrl, splitHandles } from "@/lib/credits";

/** Text whose @handles link to Instagram. */
export function CreditText({ text }: { text: string }) {
  return splitHandles(text).map((part, index) =>
    part.handle ? (
      <a key={index} href={instagramUrl(part.handle)} target="_blank" rel="noreferrer">{part.text}</a>
    ) : (
      part.text
    ),
  );
}
