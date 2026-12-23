/**
 * Core HTTP request builder and cURL snippet generator for the Next.js API Playground PWA.
 * Blocks unsafe URL schemes and strips control characters from header values.
 */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface PlaygroundRequest {
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);

export function validateEndpointUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    throw new Error(`Unsupported protocol: ${parsed.protocol}`);
  }
  return parsed.toString();
}

export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function buildCurlSnippet(req: PlaygroundRequest): string {
  const safeUrl = validateEndpointUrl(req.url);
  const parts: string[] = [`curl -X ${req.method}`, `'${safeUrl.replace(/'/g, "'\\''")}'`];

  for (const [k, v] of Object.entries(req.headers)) {
    const cleanKey = sanitizeHeaderValue(k);
    const cleanVal = sanitizeHeaderValue(v);
    if (!cleanKey) continue;
    parts.push(`-H '${cleanKey}: ${cleanVal.replace(/'/g, "'\\''")}'`);
  }

  if (req.body && req.method !== "GET" && req.method !== "DELETE") {
    parts.push(`-d '${req.body.replace(/'/g, "'\\''")}'`);
  }

  return parts.join(" ");
}
