import { create } from "zustand";
import { assignPlayer, makeSlots, moveSlot, type Formation, type Point, type Slot } from "./formations";

type StudioState = {
  teamId: string;
  formation: Formation;
  slots: Slot[];
  chooseTeam: (teamId: string) => void;
  changeFormation: (formation: Formation) => void;
  assign: (slotId: number, playerId?: string) => void;
  move: (slotId: number, point: Point) => void;
};

export const useStudio = create<StudioState>()((set) => ({
  teamId: "",
  formation: "4-3-3",
  slots: makeSlots("4-3-3"),
  chooseTeam: (teamId) => set((state) => ({ teamId, slots: makeSlots(state.formation) })),
  changeFormation: (formation) => set((state) => ({ formation, slots: makeSlots(formation, state.slots) })),
  assign: (slotId, playerId) => set((state) => ({ slots: assignPlayer(state.slots, slotId, playerId) })),
  move: (slotId, point) => set((state) => ({ slots: moveSlot(state.slots, slotId, point) })),
}));
