import type { Formation, Slot } from "./formations";
import type { GraphicStyle } from "./graphic-style";
import type { MatchDetails } from "./lineup-draft";
import type { Team } from "./squad";

export type ProjectDraft = {
  teamId: string;
  formation: Formation;
  slots: Slot[];
  substitutes: string[];
  match: MatchDetails;
  graphicStyle: GraphicStyle;
};

export type LineupProject = {
  id: string;
  name: string;
  updatedAt: number;
  draft: ProjectDraft;
  team: Team;
  opponentBadge?: string;
};

export type ProjectSummary = Pick<LineupProject, "id" | "name" | "updatedAt"> & { teamName: string };

export function captureProject(team: Team, draft: ProjectDraft): Team {
  const selected = new Set([...draft.substitutes, ...draft.slots.map(({ playerId }) => playerId)]);
  return { ...team, players: team.players.filter(({ id }) => selected.has(id)) };
}

export function projectRoster(team: Team | undefined, snapshot: Team | undefined): Team | undefined {
  if (!snapshot) return team;
  const saved = new Set(snapshot.players.map(({ id }) => id));
  const savedNumbers = new Set(snapshot.players.map(({ number }) => number));
  const current = team?.players.filter(({ id, number }) => !saved.has(id) && !savedNumbers.has(number)) ?? [];
  return { ...snapshot, players: [...snapshot.players, ...current].sort((a, b) => a.number - b.number) };
}
