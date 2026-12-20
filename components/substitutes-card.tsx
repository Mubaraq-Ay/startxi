"use client";

import { useId } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { Card, CardContent } from "@/components/ui/card";
import type { Team } from "@/lib/squad";
import { useStudio } from "@/lib/studio-store";

export function SubstitutesCard({ team }: { team?: Team }) {
  const slots = useStudio((state) => state.slots);
  const substitutes = useStudio((state) => state.substitutes);
  const addToBench = useStudio((state) => state.addToBench);
  const removeFromBench = useStudio((state) => state.removeFromBench);
  const selectId = useId();
  const squad = team?.players ?? [];
  const bench = substitutes.flatMap((id) => squad.filter((player) => player.id === id));
  const available = squad.filter((player) =>
    !substitutes.includes(player.id) && !slots.some((slot) => slot.playerId === player.id)
  );

  return (
    <Card>
      <CardContent>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Substitutes</h2>
          <span className="font-mono text-sm text-muted-foreground">{bench.length}</span>
        </div>
        {bench.length > 0 && (
          <ul aria-label="Substitutes" className="mb-4 divide-y divide-border border-y border-border">
            {bench.map((player) => (
              <li className="flex flex-wrap items-center gap-3 py-2" key={player.id}>
                <span className="w-7 shrink-0 text-center font-mono text-sm font-bold">{player.number}</span>
                <span className="min-w-0 flex-1 break-words text-sm font-semibold">{player.name}</span>
                <button type="button" aria-label={`Remove ${player.name} from substitutes`} className="min-h-10 rounded-md border border-border px-3 text-sm font-semibold hover:bg-background" onClick={() => removeFromBench(player.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        {available.length > 0 ? (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const playerId = new FormData(form).get("player");
              if (typeof playerId === "string" && available.some(({ id }) => id === playerId)) {
                addToBench(playerId);
                form.reset();
              }
            }}
          >
            <div className="min-w-0 flex-1 basis-40">
              <label htmlFor={selectId} className="block text-sm font-semibold">Available player</label>
              <select id={selectId} name="player" required defaultValue="" className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm">
                <option value="">Select a player</option>
                {available.map((player) => <option key={player.id} value={player.id}>{player.number} - {player.name}</option>)}
              </select>
            </div>
            <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-forest px-3 text-sm font-bold text-white hover:bg-[#244d37]">
              <HugeiconsIcon icon={Add01Icon} size={16} aria-hidden="true" /> Add substitute
            </button>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">{team ? "No unassigned squad players." : "Select a team to add substitutes."}</p>
        )}
      </CardContent>
    </Card>
  );
}
