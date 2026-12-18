import { useStaticNotice } from "@/lib/staticNotice";
import { filterRisks, RISKS_PATH, STATIC, staticUrl } from "./static";
import type { components } from "./types";

export type Schemas = components["schemas"];
type RisksPage = Schemas["RisksPage"];
export { STATIC };

export class ApiError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, headers: { Accept: "application/json", ...init?.headers } });
  } catch {
    throw new ApiError("network", "network", 0);
  }
  return readJson<T>(res);
}

/** Same-origin /api/*: Next rewrites it to FastAPI, MSW answers it in mock mode, and in static mode the exported JSON does. */
export async function apiGet<T>(path: string, init?: RequestInit): Promise<T> {
  if (STATIC) {
    if (RISKS_PATH.test(path)) {
      const [pathname = "", query = ""] = path.split("?");
      const [all, meta] = await Promise.all([
        fetchJson<RisksPage>(staticUrl(pathname)),
        fetchJson<{ unusual_below: number }>("/data/meta.json").catch(() => ({ unusual_below: 0.1 })),
      ]);
      return filterRisks(all, new URLSearchParams(query), meta.unusual_below) as T;
    }
    return fetchJson<T>(staticUrl(path), init);
  }
  return fetchJson<T>(path, init);
}

/** JSON request with an optional bearer token (the Supabase access token for upload routes). */
export async function apiSend<T>(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown, token?: string | null): Promise<T> {
  if (STATIC) {
    // No backend on this site: explain it in a popup instead of failing silently.
    useStaticNotice.getState().show("action");
    throw new ApiError("static_demo", "This action needs a live server.", 0);
  }
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError("network", "network", 0);
  }
  return readJson<T>(res);
}

export async function readJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let code = "internal_error";
    let message = res.statusText;
    try {
      const body = (await res.json()) as Partial<Schemas["ErrorResponse"]>;
      if (body.error?.code) code = body.error.code;
      if (body.error?.message) message = body.error.message;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(code, message, res.status);
  }
  return (await res.json()) as T;
}

export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === "1";
