import type { Player } from "../squad";

export type FootballClub = {
  id: string;
  name: string;
  country: string;
  national: boolean;
  badge: string;
};

export type FootballPlayer = {
  id: string;
  name: string;
  number: number | null;
  position: Player["position"];
  photo: string;
};

export type FootballSquad = { club: FootballClub; players: FootballPlayer[] };

export interface FootballProvider {
  searchClubs(query: string): Promise<FootballClub[]>;
  getSquad(clubId: string): Promise<FootballSquad | null>;
}

export function validFootballId(value: string): boolean {
  return /^[1-9]\d{0,11}$/.test(value);
}
