import { makeSlots } from "./formations";
import { emptyMatch, type MatchDetails } from "./lineup-draft";
import type { Team } from "./squad";

const names = ["Ola Bello", "Ife Nwosu", "Zara Cole", "Ada James", "Nia Banks", "Tomi Gray", "Maya King", "Lola Shaw", "Kemi Stone", "Mina Cross", "Efe Lane", "Sade Reed", "Tara Holt", "Imani West"];

export const sampleTeam: Team = {
  id: "sample",
  name: "Northbank FC",
  category: "Club",
  primary: "#10271f",
  secondary: "#d9fa74",
  badge: "",
  players: names.map((name, index) => ({
    id: String(index),
    name,
    number: index + 1,
    position: index === 0 ? "Goalkeeper" : index < 5 ? "Defender" : index < 8 ? "Midfielder" : "Forward",
    role: index === 5 ? "Captain" : "None",
    photo: "",
  })),
};

export const sampleMatch: MatchDetails = {
  ...emptyMatch,
  opponent: "Harbour Athletic",
  competition: "City Cup",
  date: "2026-12-20",
  kickoff: "17:30",
  venue: "Northbank Ground",
  stage: "Semi-final",
};

export const sampleSlots = makeSlots("4-3-3").map((slot) => ({ ...slot, playerId: String(slot.id) }));
export const sampleSubstitutes = ["11", "12", "13"];
