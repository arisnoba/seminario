/**
 * The About page. The same words go to search engines and AI assistants (lib/seo.ts), so what
 * they quote is always what visitors can read.
 * Every value here except the name is a placeholder. Replace them all before setting `site.prototype` to false.
 */
export const about = {
  portrait: {
    src: "/about/portrait.webp",
    alt: "Studio portrait of a man with a blunt black fringe, in a dark hooded jacket and wide jeans, on a monitor",
    width: 1440,
    height: 1794,
  },
  /** Who, where, and in which field. */
  intro:
    "I’m Park Semin (박세민), a hair stylist based in Seoul. As Seminario, I create hair for fashion editorials, album artwork, music videos, and brand campaigns.",
  /** The style of the work. */
  approach:
    "I like to start with a conversation: the story, the person, and the mood you have in mind. From there I look at how the hair naturally falls and choose one thing to bring forward, whether that’s line, volume, or texture. When an idea needs more than hair can hold, I make a wig or a headpiece for it.",
  specialties: [
    {
      name: "High-fashion hair direction",
      detail: "I shape the hair concept with your team and see it through, from first references to the final frame.",
    },
    {
      name: "Custom wig making",
      detail: "Each wig is cut, colored, and fitted for the person wearing it.",
    },
    {
      name: "Editorial headpieces",
      detail: "Sculptural pieces in hair and mixed materials, made around your story.",
    },
    {
      name: "Hair for recording artists",
      detail: "A look that feels like the artist, carried through album artwork, music videos, and press.",
    },
  ],
  terms: [
    { label: "Based in", value: "Seoul, South Korea" },
    { label: "Travel", value: "Happy to travel, in Korea and abroad" },
    { label: "Commissions", value: "Editorial, campaign, album, music video" },
    { label: "Custom pieces", value: "Please allow three weeks before the shoot" },
    { label: "Team", value: "On my own, or with assistants for larger casts" },
    { label: "Languages", value: "Korean, English" },
  ],
} as const;
