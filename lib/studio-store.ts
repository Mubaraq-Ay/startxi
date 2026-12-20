import { create } from "zustand";
import { defaultGraphicStyle, type GraphicStyle } from "./graphic-style";
import { assignPlayer, makeSlots, moveSlot, type Formation, type Point } from "./formations";
import { addSubstitute, emptyMatch, updateBenchForAssignment, type MatchDetails } from "./lineup-draft";

import type { LineupProject, ProjectDraft } from "./lineup-project";
import type { Team } from "./squad";

type StudioState = ProjectDraft & {
  projectId: string | null;
  projectName: string;
  projectTeam?: Team;
  projectOpponent?: { name: string; badge: string };
  loadProject: (project: LineupProject) => void;
  resetProject: () => void;
  markSaved: (id: string, name: string) => void;
  chooseTeam: (teamId: string) => void;
  changeFormation: (formation: Formation) => void;
  assign: (slotId: number, playerId?: string) => void;
  move: (slotId: number, point: Point) => void;
  addToBench: (playerId: string) => void;
  removeFromBench: (playerId: string) => void;
  updateMatch: (details: Partial<MatchDetails>) => void;
  updateGraphicStyle: (style: Partial<GraphicStyle>) => void;
};

const newDraft = (): ProjectDraft => ({
  teamId: "",
  formation: "4-3-3",
  slots: makeSlots("4-3-3"),
  substitutes: [],
  match: emptyMatch,
  graphicStyle: defaultGraphicStyle,
});

export const useStudio = create<StudioState>()((set) => ({
  ...newDraft(),
  projectId: null,
  projectName: "",
  loadProject: ({ id, name, draft, team, opponentBadge }) => set({
    ...draft, projectId: id, projectName: name, projectTeam: team,
    projectOpponent: opponentBadge ? { name: draft.match.opponent, badge: opponentBadge } : undefined,
  }),
  resetProject: () => set({
    ...newDraft(), projectId: null, projectName: "", projectTeam: undefined, projectOpponent: undefined,
  }),
  markSaved: (projectId, projectName) => set({ projectId, projectName }),
  chooseTeam: (teamId) => set((state) => state.teamId === teamId ? state : {
    teamId, slots: makeSlots(state.formation), substitutes: [], projectTeam: undefined,
  }),
  changeFormation: (formation) => set((state) => ({ formation, slots: makeSlots(formation, state.slots) })),
  assign: (slotId, playerId) => set((state) => ({
    slots: assignPlayer(state.slots, slotId, playerId),
    substitutes: updateBenchForAssignment(state.slots, state.substitutes, slotId, playerId),
  })),
  move: (slotId, point) => set((state) => ({ slots: moveSlot(state.slots, slotId, point) })),
  addToBench: (playerId) => set((state) => ({ substitutes: addSubstitute(state.slots, state.substitutes, playerId) })),
  removeFromBench: (playerId) => set((state) => ({ substitutes: state.substitutes.filter((id) => id !== playerId) })),
  updateGraphicStyle: (style) => set((state) => ({ graphicStyle: { ...state.graphicStyle, ...style } })),
  updateMatch: (details) => set((state) => ({ match: { ...state.match, ...details } })),
}));
