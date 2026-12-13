import type { ApiResponse } from "./types";

// Browser-side API client. Requests go to /api/v1 on the Next server,
// which rewrites them to the backend (see next.config.ts).

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string;
}

async function rawRequest<T>(path: string, { method = "GET", body, token }: RequestOptions) {
  const headers: Record<string, string> = {};
  // FormData (file uploads) sets its own multipart Content-Type with the boundary.
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";
  const auth = token ?? accessToken;
  // The backend expects the raw JWT in the Authorization header (no "Bearer").
  if (auth) headers.Authorization = auth;

  const res = await fetch(`/api/v1${path}`, {
    method,
    headers,
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "include",
  });
  const json = await res.json().catch(() => ({}));
  return { res, json: json as ApiResponse<T> & { message?: string } };
}

/** Gets a new access token using the httpOnly refresh-token cookie. */
export function refreshAccessToken(): Promise<string | null> {
  refreshPromise ??= rawRequest<{ accessToken: string }>("/auth/refresh-token", { method: "POST" })
    .then(({ res, json }) => {
      const token = res.ok ? json.data?.accessToken ?? null : null;
      accessToken = token;
      return token;
    })
    .catch(() => null)
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  let { res, json } = await rawRequest<T>(path, options);

  // Expired or invalid access token: refresh once and retry.
  if (!res.ok && !options.token && /jwt|token/i.test(json.message ?? "")) {
    if (await refreshAccessToken()) {
      ({ res, json } = await rawRequest<T>(path, options));
    }
  }

  if (!res.ok) {
    throw new ApiError(json.message || "Something went wrong. Please try again.", res.status);
  }
  return json;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

/** Only allow same-site relative paths as post-login redirects. */
export function safeRedirect(path: string | null | undefined, fallback = "/"): string {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : fallback;
}
