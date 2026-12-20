import { unstable_cache } from "next/cache";
import { createApiFootballProvider, FootballServiceError } from "./api-football";
import type { FootballProvider } from "./provider";

function getProvider(): FootballProvider {
  const key = process.env.API_FOOTBALL_KEY?.trim();
  if (!key) throw new FootballServiceError("Club import is unavailable until the server has an API-Football key.", 503);
  return createApiFootballProvider(key);
}

export const searchClubs = unstable_cache(
  async (query: string) => getProvider().searchClubs(query),
  ["football", "api-football", "clubs"],
  { revalidate: 86400 },
);

export const getSquad = unstable_cache(
  async (clubId: string) => getProvider().getSquad(clubId),
  ["football", "api-football", "squad"],
  { revalidate: 21600 },
);

export function footballError(error: unknown): Response {
  if (error instanceof FootballServiceError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  return Response.json({ error: "Club import is temporarily unavailable." }, { status: 502 });
}
