/** What search engines and AI assistants are told about the site. */
export const seo = {
  /** Without a trailing slash. */
  url: "https://seminario.kr",
  title: "SEMINARIO 박세민 | Hair Stylist",
  description: "한 장면을 위한 머리를 만듭니다. 서울의 헤어 스타일리스트 박세민(Seminario)의 헤드피스와 가발, 화보 작업.",
  person: {
    name: "Park Semin",
    /** Other names people search for. */
    alternateNames: ["박세민", "Seminario", "세미나리오"],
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
