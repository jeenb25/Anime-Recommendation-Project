import type { Anime, RecommendationResponse } from "./types";

const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  const payload = (await response.json()) as T & { error?: string };

  if (!response.ok) {
    throw new Error(payload.error ?? `Request failed with ${response.status}.`);
  }

  return payload;
}

export function getRecommendations(userId: string) {
  return request<RecommendationResponse>(
    `/users/${encodeURIComponent(userId)}/recommendations`,
  );
}

export async function searchAnime(query: string): Promise<Anime[]> {
  const payload = await request<{ results: Anime[] }>(
    `/anime/search?q=${encodeURIComponent(query)}`,
  );
  return payload.results;
}

export function saveRating(userId: string, anime: Anime, score: number) {
  return request("/ratings", {
    method: "POST",
    body: JSON.stringify({ userId, anime, score }),
  });
}

export function saveToWatchlist(userId: string, anime: Anime) {
  return request("/watchlist", {
    method: "POST",
    body: JSON.stringify({ userId, anime, status: "PLANNING" }),
  });
}
