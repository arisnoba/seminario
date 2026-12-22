import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/oranienbaum/latin-400.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "lenis/dist/lenis.css";
import { SmoothScroll } from "@/components/smooth-scroll";
import { site } from "@/data/projects";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: "Hair styling portfolio for album artwork, music videos, editorials, and campaigns.",
};

const coverTransitions = `
(() => {
  if (!('onpageswap' in window) || !('onpagereveal' in window) || !('adoptedStyleSheets' in document)) return;

  const workSlug = (path) => path?.match(/^\\/work\\/([^/]+)\\/?$/)?.[1];
  const isGallery = (path) => path === '/' || path === '/archive' || path === '/archive/';
  const handoffKey = 'seminario-cover-transition';
  const sheet = new CSSStyleSheet();
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  // Coming back to the gallery, the photos were already seen: show them at once so the
  // returning cover has something to land on.
  const seen = new CSSStyleSheet();
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, seen];
  let linkTarget;

  function sameOriginPath(value) {
    if (!value) return;
    const url = new URL(value, location.href);
    if (url.origin === location.origin) return url.pathname;
  }

  function scene(from, to) {
    if (isGallery(from) && workSlug(to)) return { slug: workSlug(to), direction: 'enter' };
    if (workSlug(from) && isGallery(to)) return { slug: workSlug(from), direction: 'return' };
  }

  function restoreGallery() {
    const rail = document.querySelector('[data-cover-rail]');
    const position = history.state?.seminarioGallery;
    if (!rail || !position) return;
    if (position.viewport === document.documentElement.clientWidth && Number.isFinite(position.top)) {
      window.scrollTo(0, position.top);
    } else {
      rail.children[position.index]?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }

  function coverSelector(cover, rail, selector) {
    const item = rail && cover.closest('[data-cover-rail] > *');
    const index = item ? Array.prototype.indexOf.call(rail.children, item) : -1;
    return index >= 0 ? '[data-cover-rail] > :nth-child(' + (index + 1) + ') ' + selector : selector;
  }

  function prepare(transition, match) {
    sheet.replaceSync('');
    const selector = match && '[data-project-cover="' + CSS.escape(match.slug) + '"]';
    const rail = document.querySelector('[data-cover-rail]');
    const frame = rail?.children[history.state?.seminarioGallery?.index];
    const cover = selector && (frame?.querySelector(selector) ?? document.querySelector(selector));
    const bounds = cover?.getBoundingClientRect();
    if (!bounds || bounds.bottom <= 0 || bounds.top >= innerHeight || bounds.right <= 0 || bounds.left >= innerWidth) {
      transition.skipTransition();
      return false;
    }

    transition.types?.add('cover');
    transition.types?.add('cover-' + match.direction);
    sheet.replaceSync(coverSelector(cover, rail, selector) + '{view-transition-name:project-cover}');
    const clear = () => sheet.replaceSync('');
    transition.finished.then(clear, clear);
    return true;
  }

  // Safari versions with cross-document transitions but no Navigation API
  // can take their destination from the clicked link and a one-time handoff.
  document.addEventListener('click', (event) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const path = sameOriginPath(link.href);
    if (path !== location.pathname) linkTarget = path;
  }, true);

  addEventListener('pageswap', (event) => {
    if (!event.viewTransition) return;
    const from = location.pathname;
    const to = sameOriginPath(event.activation?.entry?.url) ?? linkTarget ?? sameOriginPath(document.referrer);
    linkTarget = undefined;
    if (!prepare(event.viewTransition, scene(from, to))) return;
    try {
      sessionStorage.setItem(handoffKey, JSON.stringify({ from, to, time: Date.now() }));
    } catch { /* Navigation still works with browser storage disabled. */ }
  });

  addEventListener('pagereveal', (event) => {
    sheet.replaceSync('');
    let handoff;
    try {
      handoff = JSON.parse(sessionStorage.getItem(handoffKey) || 'null');
      sessionStorage.removeItem(handoffKey);
    } catch { /* Navigation still works with browser storage disabled. */ }
    if (!event.viewTransition) return;

    const from = sameOriginPath(window.navigation?.activation?.from?.url)
      ?? (handoff?.to === location.pathname && Date.now() - handoff.time < 5000 ? handoff.from : undefined);
    const match = scene(from, location.pathname);
    if (match?.direction === 'return') {
      seen.replaceSync('[data-cover-rail] [data-reveal]{clip-path:none!important;transform:none!important;transition:none!important}');
      restoreGallery();
    }
    prepare(event.viewTransition, match);
  });
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: coverTransitions }} />
      </head>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
