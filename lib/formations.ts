export const formations = {
  "4-3-3": [3, 3, 4],
  "4-2-3-1": [1, 3, 2, 4],
  "4-4-2": [2, 4, 4],
  "3-5-2": [2, 5, 3],
  "3-4-3": [3, 4, 3],
  "4-1-4-1": [1, 4, 1, 4],
} as const;

export type Formation = keyof typeof formations;
export type Point = { x: number; y: number };
export type Slot = Point & { id: number; playerId?: string };

export function makeSlots(formation: Formation, previous: Slot[] = []): Slot[] {
  const rows = formations[formation];
  const slots: Slot[] = [{ id: 0, x: 50, y: 87, playerId: previous[0]?.playerId }];
  [...rows].reverse().forEach((count, row) => {
    const y = 69 - row * (51 / (rows.length - 1));
    const spacing = Math.min(30, 68 / Math.max(1, count - 1));
    for (let column = 0; column < count; column++) {
      const id = slots.length;
      slots.push({ id, x: 50 + (column - (count - 1) / 2) * spacing, y, playerId: previous[id]?.playerId });
    }
  });
  return slots;
}

export function assignPlayer(slots: Slot[], slotId: number, playerId?: string): Slot[] {
  const target = slots.find(({ id }) => id === slotId);
  if (!target || target.playerId === playerId) return slots;
  return slots.map((slot) => {
    if (slot.id === slotId) return { ...slot, playerId };
    if (playerId && slot.playerId === playerId) return { ...slot, playerId: target.playerId };
    return slot;
  });
}

export function moveSlot(slots: Slot[], slotId: number, point: Point): Slot[] {
  const x = Math.max(10, Math.min(90, point.x));
  const y = Math.max(10, Math.min(90, point.y));
  return slots.map((slot) => slot.id === slotId ? { ...slot, x, y } : slot);
}
