import type { Player, Team } from "../squad";
import type { FootballPlayer, FootballSquad } from "./provider";

export function importedClubId(clubId: string): string {
  return `api-football:${clubId}`;
}

export function prepareImportedSquad(squad: FootballSquad) {
  const official = new Map<string, number>();
  const used = new Set<number>();
  const unique = [...new Map(squad.players.map((player) => [player.id, player])).values()];

  for (const { id, number } of unique) {
    if (number !== null && Number.isInteger(number) && number >= 1 && number <= 99 && !used.has(number)) {
      official.set(id, number);
      used.add(number);
    }
  }

  let provisional = 0;
  let omitted = 0;
  let next = 1;
  const players: Array<FootballPlayer & { number: number }> = [];
  for (const player of unique) {
    let number = official.get(player.id);
    if (number === undefined) {
      while (next <= 99 && used.has(next)) next++;
      if (next > 99) {
        omitted++;
        continue;
      }
      number = next++;
      provisional++;
    }
    players.push({ ...player, number });
  }
  return { players, provisional, omitted };
}

export function makeImportedTeam(squad: FootballSquad, badge: string, players: Player[]): Team {
  return {
    id: importedClubId(squad.club.id),
    name: squad.club.name,
    category: squad.club.national ? "National team" : "Club",
    primary: "#10271f",
    secondary: "#d9fa74",
    badge,
    players: [...players].sort((a, b) => a.number - b.number),
  };
}
