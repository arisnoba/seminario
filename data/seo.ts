/** What search engines and AI assistants are told about the site. */
export const seo = {
  /** Without a trailing slash. */
  url: "https://www.seminario.kr",
  title: "SEMINARIO — Hair Stylist Portfolio",
  description:
    "Portfolio of Park Semin (박세민, Seminario), a hair stylist creating hair, headpieces, and wigs for editorials, albums, music videos, and campaigns.",
  person: {
    name: "Park Semin",
    /** Other names people search for. */
    alternateNames: ["박세민", "Seminario"],
    jobTitle: "Hair Stylist",
    city: "Seoul",
    country: "KR",
    /** Official profiles, which tie the name to one person. */
    profiles: ["https://www.instagram.com/seminario__/"],
  },
  archiveDescription: "Every project in the Seminario portfolio, by artist, publication, type, and year.",
  contactDescription: "Contact Park Semin (Seminario) for hair styling bookings and collaborations.",
  naverVerification: "5ec77b8732291a95cea0d02d516554e6316e209c",
} as const;
