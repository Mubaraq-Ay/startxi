import type { FootballClub, FootballPlayer, FootballProvider } from "./provider";

const apiOrigin = "https://v3.football.api-sports.io";
const positions: Partial<Record<string, FootballPlayer["position"]>> = {
  goalkeeper: "Goalkeeper",
  defender: "Defender",
  midfielder: "Midfielder",
  attacker: "Forward",
  forward: "Forward",
};

type RawClub = { id?: number; name?: string; country?: string; national?: boolean };
type RawPlayer = { id?: number; name?: string; number?: number | null; position?: string };
type RawResult = { team?: RawClub; players?: RawPlayer[] };
type ApiResponse = { response?: RawResult[]; errors?: Record<string, unknown> | unknown[] };

export class FootballServiceError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function normalizeClub(team?: RawClub): FootballClub | null {
  if (!Number.isSafeInteger(team?.id) || !team?.id || team.id < 1 || !team.name?.trim()) return null;
  const id = String(team.id);
  return {
    id,
    name: team.name.trim(),
    country: team.country?.trim() ?? "",
    national: team.national === true,
    badge: `/api/football/media/team/${id}`,
  };
}

function normalizePlayer(player: RawPlayer): FootballPlayer | null {
  if (!Number.isSafeInteger(player.id) || !player.id || player.id < 1 || !player.name?.trim()) return null;
  const id = String(player.id);
  const number = player.number;
  return {
    id,
    name: player.name.trim(),
    number: typeof number === "number" && Number.isInteger(number) && number >= 1 && number <= 99 ? number : null,
    position: positions[player.position?.trim().toLowerCase() ?? ""] ?? "Unspecified",
    photo: `/api/football/media/player/${id}`,
  };
}

export function createApiFootballProvider(key: string, request: typeof fetch = fetch): FootballProvider {
  async function lookup(path: "/teams" | "/players/squads", params: Record<string, string>): Promise<RawResult[]> {
    const url = new URL(path, apiOrigin);
    url.search = new URLSearchParams(params).toString();

    try {
      const response = await request(url, {
        headers: { "x-apisports-key": key },
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (response.status === 204) return [];
      if (response.status === 429) throw new FootballServiceError("The football provider rate limit was reached. Try again later.", 429);
      if (!response.ok) throw new FootballServiceError("The football provider is temporarily unavailable.", 502);
      const result = await response.json() as ApiResponse;
      const errors = result.errors ?? {};
      if (Object.keys(errors).some((code) => code === "requests" || code === "rateLimit")) {
        throw new FootballServiceError("The football provider quota was reached. Try again later.", 429);
      }
      if (Object.keys(errors).length || !Array.isArray(result.response)) {
        throw new FootballServiceError("The football provider could not complete the request.", 502);
      }
      return result.response;
    } catch (error) {
      if (error instanceof FootballServiceError) throw error;
      throw new FootballServiceError("The football provider is temporarily unavailable.", 502);
    }
  }

  return {
    async searchClubs(query) {
      const rows = await lookup("/teams", { search: query });
      const clubs = rows.map(({ team }) => normalizeClub(team)).filter((club): club is FootballClub => club !== null && !club.national);
      return [...new Map(clubs.map((club) => [club.id, club])).values()].slice(0, 30);
    },
    async getSquad(clubId) {
      const rows = await lookup("/players/squads", { team: clubId });
      const row = rows.find(({ team }) => String(team?.id) === clubId);
      const club = normalizeClub(row?.team);
      if (!club || !row) return null;
      const players = (row.players ?? []).map(normalizePlayer).filter((player) => player !== null);
      return { club, players: [...new Map(players.map((player) => [player.id, player])).values()] };
    },
  };
}
