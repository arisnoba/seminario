export type Photo = {
  src: string;
  alt: string;
  position?: string;
  mobilePosition?: string;
};

/** One billing line in the credits rail, e.g. "Photography — Juno Herrera". */
export type Credit = {
  role: string;
  name: string;
};

export type Project = {
  slug: string;
  artist: string;
  title: string;
  year: number;
  type: "Album Artwork" | "Music Video" | "Editorial" | "Campaign";
  featured?: boolean;
  /** Commissioning label, publication, or brand shown on the Client line. */
  client: string;
  /** What the studio was credited for, shown on the Role line. */
  role: string;
  /** Full billing block, ordered the way it would print. */
  credits: Credit[];
  cover: Photo;
  mobileCover?: Omit<Photo, "alt">;
  silhouette: Photo;
  texture: Photo;
  instagramUrl: string | null;
};

export const site = {
  name: "SEMINARIO",
  role: "Hair Stylist",
  email: "studio@seminario.example",
  prototype: true,
  coverPreviewRepeats: 3,
};

// Array order controls the Index and the featured covers on the home page.
export const projects: Project[] = [
  {
    slug: "wet-look",
    artist: "Mira Venn",
    title: "The Shape of Silence",
    year: 2026,
    type: "Album Artwork",
    featured: true,
    client: "Cassette Union",
    role: "Hair Direction, On-Set Styling",
    credits: [
      { role: "Artist", name: "Mira Venn" },
      { role: "Creative Direction", name: "Lise Marchand" },
      { role: "Photography", name: "Juno Herrera" },
      { role: "Photography Assistant", name: "Casper Lund" },
      { role: "Art Direction", name: "Studio Pell" },
      { role: "Hair", name: "Seminario" },
      { role: "Hair Assistant", name: "Tae Oh" },
      { role: "Makeup", name: "Camille Royo" },
      { role: "Styling", name: "Devon Asher" },
      { role: "Set Design", name: "Atelier Nord" },
      { role: "Manicure", name: "Rin Takeda" },
      { role: "Retouching", name: "Post Atelier" },
      { role: "Production", name: "Field Office" },
      { role: "Producer", name: "Noor Haddad" },
      { role: "Label", name: "Cassette Union" },
    ],
    cover: {
      src: "/projects/wet-look/cover.webp",
      alt: "Mira Venn with a wet, piecey black bob against an olive backdrop",
      position: "50% 35%",
      mobilePosition: "50% 25%",
    },
    silhouette: {
      src: "/projects/wet-look/silhouette.webp",
      alt: "Side profile showing the bob's wet silhouette and tapered ends",
    },
    texture: {
      src: "/projects/wet-look/texture.webp",
      alt: "Close-up of the wet strands and separated fringe",
    },
    instagramUrl: null,
  },
  {
    slug: "afterimage",
    artist: "Ari Sable",
    title: "Afterimage",
    year: 2026,
    type: "Music Video",
    featured: true,
    client: "Cassette Union",
    role: "Hair Design, On-Set Continuity",
    credits: [
      { role: "Artist", name: "Ari Sable" },
      { role: "Director", name: "Mal Okonkwo" },
      { role: "Director of Photography", name: "Ines Barros" },
      { role: "Production Company", name: "Northwind Pictures" },
      { role: "Executive Producer", name: "Hana Vasquez" },
      { role: "Producer", name: "Teo Lindqvist" },
      { role: "First Assistant Director", name: "Bram Dehaene" },
      { role: "Gaffer", name: "Kostas Rhee" },
      { role: "Production Design", name: "Atelier Nord" },
      { role: "Hair", name: "Seminario" },
      { role: "Hair Assistant", name: "Lucia Pham" },
      { role: "Makeup", name: "Camille Royo" },
      { role: "Styling", name: "Devon Asher" },
      { role: "Editor", name: "Rue Fontaine" },
      { role: "Colorist", name: "Sol Ferreira" },
      { role: "Commissioner", name: "Wren Addo" },
      { role: "Label", name: "Cassette Union" },
    ],
    cover: {
      src: "/projects/afterimage/cover.webp",
      alt: "Ari Sable with a platinum crop under cobalt studio light",
      position: "50% 30%",
    },
    silhouette: {
      src: "/projects/afterimage/silhouette.webp",
      alt: "Profile of the platinum crop and raised crown",
    },
    texture: {
      src: "/projects/afterimage/texture.webp",
      alt: "Close-up of the pale, tousled ends under blue light",
    },
    instagramUrl: null,
  },
  {
    slug: "soft-structure",
    artist: "Nola Rey",
    title: "Soft Structure",
    year: 2025,
    type: "Editorial",
    featured: true,
    client: "Rivet Magazine",
    role: "Hair Concept, Sculptural Styling",
    credits: [
      { role: "Model", name: "Nola Rey" },
      { role: "Photography", name: "Juno Herrera" },
      { role: "Photography Assistant", name: "Casper Lund" },
      { role: "Fashion Director", name: "Devon Asher" },
      { role: "Styling Assistant", name: "Mina Toledo" },
      { role: "Hair", name: "Seminario" },
      { role: "Hair Assistant", name: "Tae Oh" },
      { role: "Makeup", name: "Camille Royo" },
      { role: "Manicure", name: "Rin Takeda" },
      { role: "Set Design", name: "Atelier Nord" },
      { role: "Casting", name: "Mercer Casting" },
      { role: "Production", name: "Field Office" },
      { role: "Retouching", name: "Post Atelier" },
      { role: "Publication", name: "Rivet Magazine" },
      { role: "Issue", name: "Issue 14 — Structure" },
    ],
    cover: {
      src: "/projects/soft-structure/cover.webp",
      alt: "Nola Rey with a round, sculpted afro against a terracotta backdrop",
      position: "50% 18%",
    },
    silhouette: {
      src: "/projects/soft-structure/silhouette.webp",
      alt: "Profile showing the rounded shape of the sculpted afro",
    },
    texture: {
      src: "/projects/soft-structure/texture.webp",
      alt: "Close-up of dense, tightly coiled curls",
    },
    instagramUrl: null,
  },
  {
    slug: "red-thread",
    artist: "Elia Vale",
    title: "Red Thread",
    year: 2025,
    type: "Campaign",
    featured: true,
    client: "Veda Beauty",
    role: "Hair Design, Finger-Wave Styling",
    credits: [
      { role: "Talent", name: "Elia Vale" },
      { role: "Agency", name: "Bureau Lantern" },
      { role: "Creative Direction", name: "Lise Marchand" },
      { role: "Art Direction", name: "Studio Pell" },
      { role: "Photography", name: "Juno Herrera" },
      { role: "Hair", name: "Seminario" },
      { role: "Hair Assistant", name: "Lucia Pham" },
      { role: "Makeup", name: "Camille Royo" },
      { role: "Styling", name: "Devon Asher" },
      { role: "Set Design", name: "Atelier Nord" },
      { role: "Manicure", name: "Rin Takeda" },
      { role: "Casting", name: "Mercer Casting" },
      { role: "Production", name: "Field Office" },
      { role: "Producer", name: "Noor Haddad" },
      { role: "Retouching", name: "Post Atelier" },
      { role: "Client", name: "Veda Beauty" },
    ],
    cover: {
      src: "/projects/red-thread/cover.webp",
      alt: "Elia Vale with copper finger waves in a burgundy studio",
      position: "50% 28%",
    },
    silhouette: {
      src: "/projects/red-thread/silhouette.webp",
      alt: "Side view of the short copper bob and shaped waves",
    },
    texture: {
      src: "/projects/red-thread/texture.webp",
      alt: "Close-up of the ridges in the copper finger waves",
    },
    instagramUrl: null,
  },
  {
    slug: "still-form",
    artist: "Ren Aster",
    title: "Still Form",
    year: 2025,
    type: "Editorial",
    featured: true,
    client: "Rivet Magazine",
    role: "Hair Direction, Braided Styling",
    credits: [
      { role: "Model", name: "Ren Aster" },
      { role: "Photography", name: "Casper Lund" },
      { role: "Photography Assistant", name: "Odile Brandt" },
      { role: "Fashion Director", name: "Devon Asher" },
      { role: "Styling Assistant", name: "Mina Toledo" },
      { role: "Hair", name: "Seminario" },
      { role: "Hair Assistant", name: "Tae Oh" },
      { role: "Makeup", name: "Camille Royo" },
      { role: "Manicure", name: "Rin Takeda" },
      { role: "Set Design", name: "Atelier Nord" },
      { role: "Casting", name: "Mercer Casting" },
      { role: "Production", name: "Field Office" },
      { role: "Retouching", name: "Post Atelier" },
      { role: "Publication", name: "Rivet Magazine" },
      { role: "Issue", name: "Issue 11 — Stillness" },
    ],
    cover: {
      src: "/projects/still-form/cover.webp",
      alt: "Ren Aster with a center part and sleek black hair against slate gray",
      position: "50% 25%",
    },
    silhouette: {
      src: "/projects/still-form/silhouette.webp",
      alt: "Profile showing the shape of the braided knot",
    },
    texture: {
      src: "/projects/still-form/texture.webp",
      alt: "Close-up of the interwoven strands in the black braided knot",
    },
    instagramUrl: null,
  },
  {
    slug: "low-tide",
    artist: "Sia Morrow",
    title: "Low Tide",
    year: 2024,
    type: "Album Artwork",
    featured: true,
    client: "Harbor Lights Records",
    role: "Hair Concept, Movement Styling",
    credits: [
      { role: "Artist", name: "Sia Morrow" },
      { role: "Creative Direction", name: "Lise Marchand" },
      { role: "Photography", name: "Juno Herrera" },
      { role: "Photography Assistant", name: "Casper Lund" },
      { role: "Art Direction", name: "Studio Pell" },
      { role: "Design", name: "Oren Blake" },
      { role: "Hair", name: "Seminario" },
      { role: "Hair Assistant", name: "Lucia Pham" },
      { role: "Makeup", name: "Camille Royo" },
      { role: "Styling", name: "Devon Asher" },
      { role: "Set Design", name: "Atelier Nord" },
      { role: "Retouching", name: "Post Atelier" },
      { role: "Production", name: "Field Office" },
      { role: "Producer", name: "Noor Haddad" },
      { role: "Label", name: "Harbor Lights Records" },
    ],
    cover: {
      src: "/projects/low-tide/cover.webp",
      alt: "Sia Morrow with windswept ash-brown waves against a beige backdrop",
      position: "50% 30%",
    },
    silhouette: {
      src: "/projects/low-tide/silhouette.webp",
      alt: "Side profile showing the sweep of the loose waves",
    },
    texture: {
      src: "/projects/low-tide/texture.webp",
      alt: "Close-up of brushed-out ash-brown waves",
    },
    instagramUrl: null,
  },
];

export const projectHref = (slug: string) => `/work/${slug}`;
