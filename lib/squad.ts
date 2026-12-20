export const categories = ["University", "School", "Club", "National team", "Grassroots", "Other"] as const;
export const positions = ["Goalkeeper", "Defender", "Midfielder", "Forward", "Unspecified"] as const;
export const roles = ["None", "Captain", "Vice-captain"] as const;

export type TeamDetails = {
  name: string;
  category: (typeof categories)[number];
  primary: string;
  secondary: string;
  badge: string;
};

export type Player = {
  id: string;
  name: string;
  number: number;
  position: (typeof positions)[number];
  role: (typeof roles)[number];
  photo: string;
};

export type Team = TeamDetails & { id: string; players: Player[] };

export function savePlayer(team: Team, player: Player): Team {
  const name = player.name.trim();
  if (!name) throw new Error("Enter a player name.");
  if (!Number.isInteger(player.number) || player.number < 1 || player.number > 99) {
    throw new Error("Enter a jersey number from 1 to 99.");
  }
  const teammates = team.players.filter(({ id }) => id !== player.id);
  if (teammates.some(({ number }) => number === player.number)) {
    throw new Error("That jersey number is already assigned in this squad.");
  }

  const players = teammates.map((member): Player =>
    player.role !== "None" && member.role === player.role ? { ...member, role: "None" } : member
  );
  return { ...team, players: [...players, { ...player, name }].sort((a, b) => a.number - b.number) };
}

