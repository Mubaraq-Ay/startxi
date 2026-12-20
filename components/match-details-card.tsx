"use client";

import { Card, CardContent } from "@/components/ui/card";
import type { Team } from "@/lib/squad";
import { useStudio } from "@/lib/studio-store";

const field = "mt-1 block min-h-11 w-full min-w-0 rounded-md border border-border bg-background px-3 text-sm";
const textFields = [
  { key: "competition", label: "Competition" },
  { key: "stage", label: "Round or stage" },
  { key: "venue", label: "Venue" },
] as const;

export function MatchDetailsCard({ team }: { team?: Team }) {
  const match = useStudio((state) => state.match);
  const updateMatch = useStudio((state) => state.updateMatch);
  const home = match.lineupSide === "home";
  const homeName = home ? team?.name : match.opponent.trim();
  const awayName = home ? match.opponent.trim() : team?.name;

  return (
    <Card>
      <CardContent>
        <h2 className="text-lg font-bold">Match details</h2>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-md bg-background px-3 py-3" aria-label="Fixture">
          <p className="break-words text-sm font-bold">{homeName || "Home team"}</p>
          <span className="font-mono text-xs text-muted-foreground">vs</span>
          <p className="break-words text-right text-sm font-bold">{awayName || "Away team"}</p>
        </div>
        <div className="mt-4 grid gap-4 min-[430px]:grid-cols-2">
          <label className="block min-w-0 text-sm font-semibold">
            Lineup team plays
            <select className={field} value={match.lineupSide} onChange={(event) => updateMatch({ lineupSide: event.target.value === "away" ? "away" : "home" })}>
              <option value="home">Home</option>
              <option value="away">Away</option>
            </select>
          </label>
          <label className="block min-w-0 text-sm font-semibold">
            {home ? "Away team" : "Home team"}
            <input className={field} maxLength={80} value={match.opponent} onChange={(event) => updateMatch({ opponent: event.target.value })} />
          </label>
          {textFields.map(({ key, label }) => (
            <label key={key} className="block min-w-0 text-sm font-semibold">
              {label}
              <input className={field} maxLength={120} value={match[key]} onChange={(event) => updateMatch({ [key]: event.target.value })} />
            </label>
          ))}
          <label className="block min-w-0 text-sm font-semibold">
            Match date
            <input type="date" className={field + " font-mono"} value={match.date} onChange={(event) => updateMatch({ date: event.target.value })} />
          </label>
          <label className="block min-w-0 text-sm font-semibold">
            Kick-off
            <input type="time" className={field + " font-mono"} value={match.kickoff} onChange={(event) => updateMatch({ kickoff: event.target.value })} />
            <span className="mt-1 block text-xs font-normal text-muted-foreground">Local time at the venue</span>
          </label>
        </div>
      </CardContent>
    </Card>
  );
}
