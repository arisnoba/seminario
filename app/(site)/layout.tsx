import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/oranienbaum/latin-400.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "lenis/dist/lenis.css";
import { SmoothScroll } from "@/components/smooth-scroll";
import { CLIP_SECONDS } from "@/lib/admin/cover-clips";
import { site } from "@/data/projects";
import { seo } from "@/data/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(seo.url),
  title: { default: seo.title, template: `%s | ${site.name}` },
  description: seo.description,
  verification: { other: { "naver-site-verification": seo.naverVerification } },
  // Placeholder text should not end up in search results.
  robots: site.prototype ? { index: false, follow: false } : { index: true, follow: true, "max-image-preview": "large" },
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

  // A cover scrolled past waits just above the screen, so it can still come down into the gallery.
  // It is captured apart from the page, which stays as it was. One pixel keeps it on screen.
  const returnFromAbove = (bounds) => 'translate:0 ' + (1 - bounds.bottom) + 'px!important;';

  function prepare(transition, match, leaving = false) {
    // A transition skipped here or by the browser itself (Safari, going back) rejects ready,
    // which would otherwise be reported as an error.
    transition.ready.catch(() => {});
    sheet.replaceSync('');
    const selector = match && '[data-project-cover="' + CSS.escape(match.slug) + '"]';
    const rail = document.querySelector('[data-cover-rail]');
    const frame = rail?.children[history.state?.seminarioGallery?.index];
    const cover = selector && (frame?.querySelector(selector) ?? document.querySelector(selector));
    const bounds = cover?.getBoundingClientRect();
    const passed = leaving && match?.direction === 'return' && bounds?.bottom <= 0;
    if (!bounds || (bounds.bottom <= 0 && !passed) || bounds.top >= innerHeight || bounds.right <= 0 || bounds.left >= innerWidth) {
      transition.skipTransition();
      return false;
    }

    transition.types?.add('cover');
    transition.types?.add('cover-' + match.direction);
    // The frame closes in on the same point of the photo as the crop on the home page.
    const image = cover.querySelector('img');
    const focus = image ? getComputedStyle(image).objectPosition : cover.dataset.focus ?? '50% 50%';
    sheet.replaceSync(coverSelector(cover, rail, selector) + '{' + (passed ? returnFromAbove(bounds) : '') + 'view-transition-name:project-cover}'
      + '::view-transition-old(project-cover),::view-transition-new(project-cover){object-position:' + focus + '}');
    const clear = () => sheet.replaceSync('');
    transition.finished.then(clear, clear);
    return cover;
  }

  const videoIn = (cover) => cover.matches('video') ? cover : cover.querySelector('video');

  // Where a moving cover is, and what it shows, so the next page can carry on from there.
  function readVideo(cover) {
    const video = videoIn(cover);
    if (!video || video.readyState < 2) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    return { at: video.currentTime, frame: canvas.toDataURL('image/jpeg', .85) };
  }

  function resumeVideo(cover, state) {
    const video = videoIn(cover);
    if (!video || !state) return;
    if (video.poster) video.poster = state.frame;
    // The home page only has the start of the video.
    video.currentTime = cover.closest('[data-cover-rail]') ? state.at % ${CLIP_SECONDS} : state.at;
  }

  // Each page asks for the photo at its own size. Until that one arrives, the one just seen stands in.
  const seenPhoto = (cover) => {
    const image = cover.querySelector('img');
    return image?.complete && image.naturalWidth ? image.currentSrc : undefined;
  };

  function standIn(cover, src) {
    const image = cover.querySelector('img');
    if (!image || !src || (image.complete && image.naturalWidth)) return;
    image.style.background = 'url("' + CSS.escape(src) + '") ' + getComputedStyle(image).objectPosition + ' / cover';
    image.addEventListener('load', () => { image.style.background = ''; }, { once: true });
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
    const cover = prepare(event.viewTransition, scene(from, to), true);
    if (!cover) return;
    try {
      sessionStorage.setItem(handoffKey, JSON.stringify({ from, to, time: Date.now(), video: readVideo(cover), photo: seenPhoto(cover) }));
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

    if (handoff?.to !== location.pathname || Date.now() - handoff.time > 5000) handoff = undefined;
    const from = sameOriginPath(window.navigation?.activation?.from?.url) ?? handoff?.from;
    const match = scene(from, location.pathname);
    if (match?.direction === 'return') {
      seen.replaceSync('[data-cover-rail] [data-reveal]{clip-path:none!important;transform:none!important;transition:none!important}h1{animation:none!important}');
      restoreGallery();
    }
    const cover = prepare(event.viewTransition, match);
    if (cover) {
      resumeVideo(cover, handoff?.video);
      standIn(cover, handoff?.photo);
    }
  });
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/bmg8kys.css" />
        <script dangerouslySetInnerHTML={{ __html: coverTransitions }} />
      </head>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
