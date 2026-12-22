import type { AdminContent, AdminProject, Visibility } from "./types";

/** A refusal from the server, worded for the person using the admin. */
export class RepositoryError extends Error {}

async function call(path: string, init?: RequestInit) {
  const response = await fetch(`/api/admin/${path}`, init);
  if (response.ok) return response;
  const { error } = await response.json().catch(() => ({ error: undefined }));
  throw typeof error === "string" ? new RepositoryError(error) : new Error(`${path}: ${response.status}`);
}

const send = async (method: string, path: string, body?: unknown, options?: RequestInit) => {
  await call(path, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } }),
    ...options,
  });
};

/** Everything the admin screens need from the server. */
export const repository = {
  load: async (): Promise<AdminContent> => (await call("content", { cache: "no-store" })).json(),
  /** Ends the project's draft. */
  save: (project: AdminProject) => send("PUT", `projects/${project.id}`, project),
  setVisibility: (id: string, visibility: Visibility) => send("PATCH", `projects/${id}`, { visibility }),
  remove: (id: string) => send("DELETE", `projects/${id}`),
  reorder: (ids: string[]) => send("PUT", "order", ids),
  // keepalive lets the last edit finish while the tab is being put away.
  saveDraft: (project: AdminProject) => send("PUT", `drafts/${project.id}`, project, { keepalive: true }),
  removeDraft: (id: string) => send("DELETE", `drafts/${id}`),
  /** Uploads a file and returns its URL. */
  putFile: async (file: Blob): Promise<string> => {
    const response = await call("files", { method: "POST", body: file, headers: { "Content-Type": file.type } });
    return (await response.json()).src;
  },
};
