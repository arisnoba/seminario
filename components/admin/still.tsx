import { cn } from "@/lib/utils";

/** A photo or a video's poster, cropped around its focus point. */
export function Still({ src, focus, className }: {
  src: string | null;
  focus?: { x: number; y: number };
  className?: string;
}) {
  return (
    <span className={cn("block overflow-hidden bg-muted", className)}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- Already sized for the site when uploaded.
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          className="size-full object-cover"
          style={focus && { objectPosition: `${focus.x}% ${focus.y}%` }}
        />
      )}
    </span>
  );
}
