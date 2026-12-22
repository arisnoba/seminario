/**
 * Opens each `[data-reveal]` photo once it is both on screen and decoded, so the wipe
 * (styled in globals.css) covers the loading time instead of following it.
 * `data-opened` marks a photo whose wipe has finished.
 * None opens before `openingMs` has passed; later ones open without that wait.
 */
export function attachReveal(root: HTMLElement, openingMs = 0) {
  const opensAt = performance.now() + openingMs;
  const photos = [...root.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])")];
  // The clipped photo itself has no visible area to observe, so its parent stands in.
  const byParent = new Map(photos.map((photo) => [photo.parentElement as Element, photo]));
  const onScreen = new Set<Element>();
  const ready = new Set<Element>();

  function open(parent: Element) {
    const photo = byParent.get(parent);
    if (!photo || !onScreen.has(parent) || !ready.has(parent)) return;
    const wait = Math.max(0, opensAt - performance.now());
    if (wait > 0) photo.style.transitionDelay = `calc(var(--reveal-delay, 0ms) + ${Math.round(wait)}ms)`;
    photo.dataset.revealed = "";
    // Without a transition, as on the way back from a detail page, there is nothing to wait for.
    void Promise.allSettled(photo.getAnimations().map(({ finished }) => finished)).then(() => { photo.dataset.opened = ""; });
    view.unobserve(parent);
  }

  async function load(parent: Element) {
    const image = parent.querySelector("img");
    if (image) {
      image.loading = "eager";
      // A photo that fails to load still opens, showing its alt text.
      await image.decode().catch(() => undefined);
    }
    ready.add(parent);
    open(parent);
  }

  const near = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      near.unobserve(target);
      void load(target);
    }
  }, { rootMargin: "100% 0px" });

  const view = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) onScreen.add(target);
      else onScreen.delete(target);
      open(target);
    }
  }, { threshold: 0.05 });

  for (const parent of byParent.keys()) {
    near.observe(parent);
    view.observe(parent);
  }

  return () => {
    near.disconnect();
    view.disconnect();
  };
}
