import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";
import { mediaRedirects } from "./lib/media-redirects";

// This computer's own addresses, so a phone on the same Wi-Fi can use the development server.
const localAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter(({ family, internal }) => family === "IPv4" && !internal)
  .map(({ address }) => address);

const nextConfig: NextConfig = {
  allowedDevOrigins: localAddresses,
  redirects: async () => mediaRedirects(process.env),
  images: {
    // Photos the site itself serves, resized to the width they are shown at.
    localPatterns: ["/media/**", "/projects/**", "/about/**"].map((pathname) => ({ pathname, search: "" })),
    qualities: [75, 85],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
};

export default nextConfig;
