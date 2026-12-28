import { AwsClient } from "aws4fetch";

/** How long a browser has to start an upload. */
const UPLOAD_SECONDS = 600;

export type R2Config = { endpoint: string; bucket: string; accessKeyId: string; secretAccessKey: string };

/** Null unless every key is present. */
export function r2ConfigFrom(env: Record<string, string | undefined>): R2Config | null {
  const { R2_ACCOUNT_ID: account, R2_ACCESS_KEY_ID: accessKeyId, R2_SECRET_ACCESS_KEY: secretAccessKey, R2_BUCKET: bucket } = env;
  if (!account || !accessKeyId || !secretAccessKey || !bucket) return null;
  return { endpoint: `https://${account}.r2.cloudflarestorage.com`, bucket, accessKeyId, secretAccessKey };
}

/**
 * Where the site keeps its files: R2 when `MEDIA_STORAGE=r2`, otherwise this computer.
 * The keys alone do not switch, because existing files have to be copied over first.
 */
export function servingR2ConfigFrom(env: Record<string, string | undefined>): R2Config | null {
  if (env.MEDIA_STORAGE !== "r2") return null;
  const config = r2ConfigFrom(env);
  if (!config) throw new Error("MEDIA_STORAGE=r2 needs every R2_ key.");
  return config;
}

/** The few calls the site makes to R2. Files stay private: only signed requests reach them. */
export function createR2({ endpoint, bucket, accessKeyId, secretAccessKey }: R2Config) {
  const client = new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region: "auto" });

  async function send(method: string, name: string, expected: number[], init?: RequestInit) {
    const url = `${endpoint}/${bucket}/${name}`;
    // Signed here but sent with the original body: inside Next, a signed Request loses its length.
    const { headers } = await client.sign(url, { method, ...init });
    const response = await fetch(url, { method, ...init, headers });
    if (response.ok && expected.includes(response.status)) return response;
    // Read to the end rather than cancelled, which never settles on the copy Next keeps.
    await response.arrayBuffer();
    if (expected.includes(response.status)) return new Response(null, { status: response.status });
    throw new Error(`R2 ${method} ${name} failed: ${response.status}`);
  }

  return {
    /** An address a browser can PUT one file of exactly this type and size to. */
    presignPut: async (name: string, type: string, size: number) => {
      const { url } = await client.sign(`${endpoint}/${bucket}/${name}?X-Amz-Expires=${UPLOAD_SECONDS}`, {
        method: "PUT",
        headers: { "Content-Type": type, "Content-Length": String(size) },
        // Type and length are left out of the signature unless asked for.
        aws: { signQuery: true, allHeaders: true },
      });
      return url;
    },
    put: async (name: string, body: BufferSource, type: string) => {
      await send("PUT", name, [200], { body, headers: { "Content-Type": type } });
    },
    /** 200, or 206 for a range. 404 and 416 come back for the caller to pass on. */
    get: (name: string, range: string | null) =>
      send("GET", name, [200, 206, 404, 416], range ? { headers: { Range: range } } : undefined),
    exists: async (name: string) => (await send("HEAD", name, [200, 404])).status === 200,
    remove: async (name: string) => {
      await send("DELETE", name, [200, 204, 404]);
    },
  };
}
