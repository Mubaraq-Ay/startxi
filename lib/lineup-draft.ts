import type { Slot } from "./formations";

export type MatchDetails = {
  lineupSide: "home" | "away";
  opponent: string;
  competition: string;
  date: string;
  kickoff: string;
  venue: string;
  stage: string;
};

export const emptyMatch: MatchDetails = {
  lineupSide: "home",
  opponent: "",
  competition: "",
  date: "",
  kickoff: "",
  venue: "",
  stage: "",
};

export function addSubstitute(slots: Slot[], substitutes: string[], playerId: string): string[] {
  if (!playerId || substitutes.includes(playerId) || slots.some((slot) => slot.playerId === playerId)) {
    return substitutes;
  }
  return [...substitutes, playerId];
}

export function updateBenchForAssignment(slots: Slot[], substitutes: string[], slotId: number, playerId?: string): string[] {
  const slot = slots.find(({ id }) => id === slotId);
  if (!slot || !playerId || !substitutes.includes(playerId)) return substitutes;
  const displaced = slot.playerId;
  return substitutes.flatMap((id) => id === playerId ? (displaced ? [displaced] : []) : [id]);
}
