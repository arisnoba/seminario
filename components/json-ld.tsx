import { serializeSchema } from "@/lib/seo";

/** Structured data describing the page to search engines and AI assistants. */
export const JsonLd = ({ schema }: { schema: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeSchema(schema) }} />
);
