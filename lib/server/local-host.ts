import { networkInterfaces } from "node:os";

/** This computer's own names. Read each time, because the address changes with the Wi-Fi. */
const localNames = () => new Set([
  "localhost",
  ...Object.values(networkInterfaces()).flatMap((addresses) => addresses ?? [])
    .map(({ address, family }) => (family === "IPv6" ? `[${address}]` : address)),
]);

/**
 * Whether a Host header names this computer. Another site can point its own domain here
 * (DNS rebinding), and then its Origin and Host match each other, but not one of these.
 */
export function isLocalHost(host: string | null, names: ReadonlySet<string> = localNames()) {
  return host !== null && URL.canParse(`http://${host}`) && names.has(new URL(`http://${host}`).hostname);
}
