"use client";

import { useEffect, useState } from "react";

/** A way into the admin from the page itself, shown only to a signed-in admin. */
export function EditProjectLink({ slug, className }: { slug: string; className?: string }) {
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    fetch(`/api/edit-link?slug=${encodeURIComponent(slug)}`, { signal: abort.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => setHref(body?.href ?? null))
      // Without an answer the page is simply the public one.
      .catch(() => {});
    return () => abort.abort();
  }, [slug]);

  return href ? <a className={className} href={href}>수정</a> : null;
}
