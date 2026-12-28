/** What search engines and AI assistants are told about the site. */
export const seo = {
  /** Without a trailing slash. */
  url: "https://seminario.kr",
  title: "SEMINARIO — Hair Stylist Portfolio",
  description: "Seoul hair stylist Park Semin (박세민, Seminario) — hair, headpieces, and wigs.",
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
  archiveDescription: "Full project archive of Seminario (Park Semin) by artist, client, and year.",
  contactDescription: "Contact Park Semin (Seminario) for hair styling bookings and collaborations.",
  naverVerification: "a4bcc4c2d54394c87e4a83fedff9a7976c66bd45",
} as const;
