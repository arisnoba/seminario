import { CLIP_SECONDS, clipSize } from "./cover-clips";

const MAX_BITS_PER_SECOND = 1_200_000;
const BITRATE_SAMPLE_PACKETS = 150;
const TIMEOUT_MS = 90_000;

/**
 * Encodes the short, silent clip the home page plays, on this device. Only the start of the video
 * is read, so a large file costs no more than a small one. Throws when the browser cannot encode.
 * `source` is a picked file, or the address of a stored one.
 */
export async function makeClip(source: File | string): Promise<Blob> {
  // Loaded only when there is a video to encode.
  const { BlobSource, BufferTarget, Conversion, Input, MP4, Mp4OutputFormat, Output, Quality, UrlSource } = await import("mediabunny");
  const input = new Input({
    formats: [MP4],
    // `direct` keeps the request on this site; see lib/media-redirects.ts.
    source: typeof source === "string"
      ? new UrlSource(new URL(`${source}?direct=1`, location.href), { getRetryDelay: (attempts) => (attempts < 3 ? 1 : null) })
      : new BlobSource(source),
  });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error("The file has no video track");
    const start = Math.max(0, await track.getFirstTimestamp());
    // An already light video must not grow.
    const { averageBitrate } = await track.computePacketStats(BITRATE_SAMPLE_PACKETS);
    const target = new BufferTarget();
    const conversion = await Conversion.init({
      input,
      output: new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target }),
      tracks: "primary",
      trim: { start, end: start + CLIP_SECONDS },
      video: {
        ...clipSize(await track.getDisplayWidth(), await track.getDisplayHeight()),
        fit: "fill",
        codec: "avc",
        quality: new Quality({ bitrate: Math.round(Math.min(MAX_BITS_PER_SECOND, averageBitrate || MAX_BITS_PER_SECOND)) }),
        forceTranscode: true,
      },
      audio: { discard: true },
      showWarnings: false,
    });
    if (!conversion.isValid || !conversion.utilizedTracks.includes(track)) {
      throw new Error(`Cannot encode: ${conversion.discardedTracks.map(({ reason }) => reason).join(", ")}`);
    }
    await withTimeout(conversion.execute(), () => conversion.cancel());
    if (!target.buffer) throw new Error("The encoder returned nothing");
    return new Blob([target.buffer], { type: "video/mp4" });
  } finally {
    input.dispose();
  }
}

/** A phone can suspend its encoder without an error. */
async function withTimeout(work: Promise<void>, cancel: () => Promise<void>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error("Encoding took too long"));
      void cancel().catch(() => undefined);
    }, TIMEOUT_MS);
  });
  try {
    await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}
