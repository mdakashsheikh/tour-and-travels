import "server-only";
import { cacheLife } from "next/cache";
import type { ApiResponse, Division, Tour, TourType } from "./types";

const API_URL = `${process.env.BACKEND_URL ?? "http://localhost:5000"}/api/v1`;

async function get<T>(path: string): Promise<ApiResponse<T> | null> {
  try {
    const res = await fetch(`${API_URL}${path}`);
    if (!res.ok) return null;
    return (await res.json()) as ApiResponse<T>;
  } catch {
    // Backend unreachable: render empty states instead of crashing the page.
    return null;
  }
}

export async function getDivisions(): Promise<Division[]> {
  "use cache";
  cacheLife("minutes");
  return (await get<Division[]>("/division"))?.data ?? [];
}

export async function getTourTypes(): Promise<TourType[]> {
  "use cache";
  cacheLife("minutes");
  return (await get<TourType[]>("/tour/tour-types"))?.data ?? [];
}

/** `query` is a URLSearchParams string built from whitelisted keys only. */
export async function getTours(query: string): Promise<Tour[]> {
  "use cache";
  cacheLife("minutes");
  return (await get<Tour[]>(`/tour?${query}`))?.data ?? [];
}

/** Total number of tours (backend meta.total counts all tours, unfiltered). */
export async function getTourCount(): Promise<number> {
  "use cache";
  cacheLife("minutes");
  return (await get<Tour[]>("/tour?limit=1&fields=_id"))?.meta?.total ?? 0;
}

export async function getTourBySlug(slug: string): Promise<Tour | null> {
  "use cache";
  cacheLife("minutes");
  const params = new URLSearchParams({ slug, limit: "1" });
  return (await get<Tour[]>(`/tour?${params}`))?.data?.[0] ?? null;
}
