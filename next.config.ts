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
  // Vercel's image optimisation has a small free allowance, and a full one leaves photos broken.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
};

export default nextConfig;
