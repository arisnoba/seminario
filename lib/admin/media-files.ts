import { MAX_FILE_BYTES } from "./limits";
import { makeClip } from "./make-clip";
import { newId } from "./new-id";
import { repository } from "./repository";
import type { MediaItem } from "./types";

export const ACCEPTED_FILES = "image/*,video/mp4";

const MAX_EDGE = 2560;
const JPEG_QUALITY = 0.86;
const POSTER_SECOND = 1;
const VIDEO_TIMEOUT_MS = 20_000;

/** An error whose message is meant for the person uploading. */
export class MediaError extends Error {}

/** Shrinks a photo, or reads a video's still, then stores the result. */
export async function importFile(file: File): Promise<MediaItem> {
  const base = { id: newId(), alt: "", focus: { x: 50, y: 50 } };
  if (file.type === "video/mp4") {
    if (file.size > MAX_FILE_BYTES) throw new MediaError(`${file.name}: 영상은 500MB까지 올릴 수 있어요.`);
    const poster = await withObjectUrl(file, (url) => readPoster(url, file.name));
    const clip = await makeClip(file).catch((error) => {
      // The video still works without one, and the project list offers to try again.
      console.warn("No clip for the home page", error);
      return null;
    });
    return {
      ...base,
      kind: "video",
      src: await repository.putFile(file),
      poster: await repository.putFile(poster.blob),
      ...(clip ? { clip: await repository.putFile(clip) } : {}),
      width: poster.width,
      height: poster.height,
    };
  }
  if (file.type.startsWith("video/")) throw new MediaError(`${file.name}: 영상은 MP4만 올릴 수 있어요.`);
  const photo = await withObjectUrl(file, (url) => shrinkPhoto(url, file.name));
  return { ...base, kind: "image", src: await repository.putFile(photo.blob), poster: null, width: photo.width, height: photo.height };
}

async function withObjectUrl<T>(file: Blob, work: (url: string) => Promise<T>) {
  const url = URL.createObjectURL(file);
  try {
    return await work(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function shrinkPhoto(url: string, name: string) {
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    throw new MediaError(`${name}: 이 브라우저에서 열 수 없는 사진이에요. JPG나 PNG로 올려주세요.`);
  }
  return drawJpeg(image, image.naturalWidth, image.naturalHeight);
}

async function readPoster(url: string, name: string) {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  const unreadable = `${name}: 재생할 수 없는 영상이에요. H.264 MP4인지 확인해주세요.`;
  try {
    const loaded = once(video, "loadeddata", unreadable);
    video.src = url;
    video.load();
    await loaded;
    // Audio plays but there is no picture when the browser lacks the video codec.
    if (!video.videoWidth) throw new MediaError(unreadable);
    const sought = once(video, "seeked", unreadable);
    video.currentTime = Math.min(POSTER_SECOND, video.duration / 2);
    await sought;
    return await drawJpeg(video, video.videoWidth, video.videoHeight);
  } finally {
    video.removeAttribute("src");
    video.load();
  }
}

function once(video: HTMLVideoElement, event: "loadeddata" | "seeked", message: string) {
  return new Promise<void>((resolve, reject) => {
    const fail = () => reject(new MediaError(message));
    const timer = setTimeout(fail, VIDEO_TIMEOUT_MS);
    video.addEventListener(event, () => { clearTimeout(timer); resolve(); }, { once: true });
    video.addEventListener("error", () => { clearTimeout(timer); fail(); }, { once: true });
  });
}

async function drawJpeg(source: CanvasImageSource, width: number, height: number) {
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");
  // JPEG has no transparency; without this, clear areas turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Encoding failed"))), "image/jpeg", JPEG_QUALITY);
  });
  return { blob, width: canvas.width, height: canvas.height };
}
