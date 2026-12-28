/**
 * The About page. The same words go to search engines and AI assistants (lib/seo.ts), so what
 * they quote is always what visitors can read.
 */
export const about = {
  portrait: {
    src: "/about/studio-portrait.webp",
    alt: "Studio portrait of a man with a blunt black fringe, in a dark hooded jacket and wide jeans, standing on a grey backdrop",
    width: 1440,
    height: 1920,
  },
  /** Who, where, and in which field. */
  intro:
    "I’m Park Semin (박세민), a hair stylist based in Seoul and available worldwide. As Seminario, I create hair, headpieces, and wigs for fashion editorials, album artwork, music videos, and brand campaigns.",
  /** The same in Korean, for Korean searches. */
  introKo:
    "서울에서 활동하는 헤어 스타일리스트 박세민(세미나리오)입니다. 패션 화보, 앨범 아트워크, 뮤직비디오, 브랜드 캠페인을 위한 헤어와 헤드피스, 가발을 만듭니다. 해외 작업도 가능합니다.",
  /** The style of the work. */
  approach:
    "I treat hair as a sculptural material, working between fashion and art. Original headpieces and custom wigs are at the center of my practice, each designed for a single image. I build from silhouette, texture, and proportion, until the hair becomes a form of its own.",
  specialties: [
    {
      name: "Original headpieces",
      detail: "One-of-a-kind sculptural forms in hair and mixed materials.",
    },
    {
      name: "Custom wigs",
      detail: "Designed, cut, and colored for the character of each image.",
    },
    {
      name: "High-fashion hair direction",
      detail: "Hair concepts for editorials and campaigns, from first reference to final frame.",
    },
    {
      name: "Hair for recording artists",
      detail: "A distinct visual identity across album artwork, music videos, and press.",
    },
  ],
  /** Chosen by hand from the Instagram posts, only where the account is certain. Members are named with their group. */
  artists: [
    "CORTIS",
    "EJAE",
    "ZEROBASEONE",
    "IVE",
    "VERNON of SEVENTEEN",
    "JUN of SEVENTEEN",
    "MINNIE of i-dle",
    "GISELLE of aespa",
    "EVNNE",
    "HUTA of BTOB",
    "HWANG HEECHAN",
  ],
  terms: [
    { label: "Based in", value: "Seoul, South Korea" },
    { label: "Available for", value: "Projects anywhere in the world" },
    { label: "Commissions", value: "Editorial, campaign, album, music video" },
    { label: "Custom pieces", value: "Usually 2–4 weeks before the shoot, agreed per project" },
    { label: "Team", value: "On my own, or with assistants for larger casts" },
    { label: "Languages", value: "Korean, English" },
  ],
} as const;
