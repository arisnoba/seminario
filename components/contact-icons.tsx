/**
 * Drawn like the letters of Oranienbaum they sit beside: thick uprights, hairline horizontals.
 * 1000 units are 1em. The square is taller than the envelope so both cover the same area.
 */
export function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 760 540" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M0 0H760V540H0ZM58 26V514H702V26Z" />
      {/* The flap is a V: one heavy stroke, one light. */}
      <path d="M52 20H142L399 322L672 20H708L380 384Z" />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 660 640" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M185 0H475A185 185 0 0 1 660 185V455A185 185 0 0 1 475 640H185A185 185 0 0 1 0 455V185A185 185 0 0 1 185 0ZM193 26A135 159 0 0 0 58 185V455A135 159 0 0 0 193 614H467A135 159 0 0 0 602 455V185A135 159 0 0 0 467 26Z" />
      {/* The lens is an o. */}
      <path fillRule="evenodd" d="M330 164A150 156 0 0 1 330 476A150 156 0 0 1 330 164ZM330 188A92 132 0 0 0 330 452A92 132 0 0 0 330 188Z" />
      <circle cx="496" cy="140" r="34" />
    </svg>
  );
}
