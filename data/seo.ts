/**
 * What search engines and AI assistants are told about the site.
 * Every value here except the name is a placeholder. Replace them all, `data/about.ts`, and `site.email`, before setting
 * `site.prototype` to false, which is what opens the site to search.
 */
export const seo = {
  /** Without a trailing slash. */
  url: "https://seminario.example",
  title: "SEMINARIO — Hair Stylist Portfolio",
  description:
    "Portfolio of Park Semin (Seminario), a hair stylist creating hair, headpieces, and wigs for magazine editorials, album artwork, music videos, and brand campaigns.",
  person: {
    name: "Park Semin",
    /** Other names people search for. */
    alternateNames: ["박세민", "Seminario"],
    jobTitle: "Hair Stylist",
    city: "Seoul",
    country: "KR",
    /** Official profiles, which tie the name to one person. */
    profiles: ["https://www.instagram.com/example/"],
  },
  archiveDescription: "Every project in the Seminario portfolio, by artist, publication, type, and year.",
  contactDescription: "Contact Park Semin (Seminario) for hair styling bookings and collaborations.",
} as const;
