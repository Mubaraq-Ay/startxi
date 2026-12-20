"use client";

import Link from "next/link";
import { DragDropProvider, PointerSensor, useDraggable, type DragEndEvent } from "@dnd-kit/react";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Pitch } from "@/components/pitch-preview";
import { ProjectControls } from "@/components/project-controls";
import { projectRoster } from "@/lib/lineup-project";
import { MatchDetailsCard } from "@/components/match-details-card";
import { SubstitutesCard } from "@/components/substitutes-card";
import { Card, CardContent } from "@/components/ui/card";
import { formations, type Formation, type Slot } from "@/lib/formations";
import type { Player, Team } from "@/lib/squad";
import { useStudio } from "@/lib/studio-store";
import { listTeams } from "@/lib/team-storage";

const field = "mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm";
const directions: Record<string, readonly [number, number]> = {
  ArrowUp: [0, -2], ArrowDown: [0, 2], ArrowLeft: [-2, 0], ArrowRight: [2, 0],
};

const pitchSensors = [PointerSensor];

function PitchMarker({
  slot, occupant, selected, onSelect, onNudge,
}: {
  slot: Slot;
  occupant?: Player;
  selected: boolean;
  onSelect: () => void;
  onNudge: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const { ref } = useDraggable({ id: slot.id });
  const title = slot.id === 0 ? "Goalkeeper slot" : `Slot ${slot.id + 1}`;
  return (
    <button
      ref={ref}
      type="button"
      aria-label={occupant ? `${title}, ${occupant.name}, number ${occupant.number}${occupant.role === "None" ? "" : `, ${occupant.role}`}` : title}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={onNudge}
      className="absolute z-0 grid touch-none cursor-grab active:cursor-grabbing size-[clamp(1.8rem,5vw,2.6rem)] -translate-1/2 place-items-center rounded-full border border-white/65 bg-forest font-mono text-xs font-bold text-white shadow-sm hover:z-10 hover:border-white focus-visible:z-10 focus-visible:outline-accent aria-pressed:z-10 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-forest"
      style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
    >
      {occupant?.photo ? (
        <>
          {/* Photos are local data URLs from the squad. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={occupant.photo} alt="" className="absolute inset-0 size-full rounded-full object-cover" />
          <span className="absolute right-0 bottom-0 rounded-full bg-forest px-1 text-[9px] leading-3 text-white">{occupant.number}</span>
        </>
      ) : occupant?.number ?? (slot.id === 0 ? "GK" : <HugeiconsIcon icon={Add01Icon} size={14} aria-hidden="true" />)}
      {occupant && occupant.role !== "None" && (
        <span aria-hidden="true" className="absolute -top-1 -right-1 rounded-full bg-accent px-1 text-[9px] leading-3 text-forest">
          {occupant.role === "Captain" ? "C" : "VC"}
        </span>
      )}
      {occupant && <span className="pointer-events-none absolute top-full mt-1 max-w-20 truncate rounded bg-forest/90 px-1 font-sans text-[10px] text-white">{occupant.name}</span>}
    </button>
  );
}

export function LineupPitch() {
  const pitchRef = useRef<HTMLDivElement>(null);
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState(false);
  const [activeId, setActiveId] = useState(0);
  const [placing, setPlacing] = useState(false);
  const { teamId, formation, slots, substitutes, match, projectTeam, projectOpponent, chooseTeam, changeFormation, assign, move } = useStudio();
  const team = projectRoster(teams?.find(({ id }) => id === teamId), projectTeam);
  const teamOptions = projectTeam && !teams?.some(({ id }) => id === projectTeam.id)
    ? [...(teams ?? []), projectTeam]
    : teams ?? [];
  const opponentName = match.opponent.trim().toLowerCase();
  const opponentBadge = teams?.find(({ id, name }) => id !== teamId && name.toLowerCase() === opponentName)?.badge
    || (projectOpponent?.name.trim().toLowerCase() === opponentName ? projectOpponent.badge : undefined);
  const active = slots.find(({ id }) => id === activeId) ?? slots[0];
  const player = team?.players.find(({ id }) => id === active.playerId);

  useEffect(() => {
    let active = true;
    listTeams().then((saved) => {
      if (active) setTeams(saved.sort((a, b) => a.name.localeCompare(b.name)));
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);

  function nudge(event: KeyboardEvent<HTMLButtonElement>, slot: Slot) {
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const [dx, dy] = direction;
    move(slot.id, { x: slot.x + dx, y: slot.y + dy });
  }

  function place(event: MouseEvent<HTMLDivElement>) {
    if (!placing || (event.target as Element).closest("button")) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    move(active.id, {
      x: 100 * (event.clientX - bounds.left) / bounds.width,
      y: 100 * (event.clientY - bounds.top) / bounds.height,
    });
    setPlacing(false);
  }

  function finishDrag({ canceled, operation }: DragEndEvent) {
    if (canceled) return;
    const slot = slots.find(({ id }) => id === operation.source?.id);
    const bounds = pitchRef.current?.getBoundingClientRect();
    const { x, y } = operation.transform;
    if (!slot || !bounds?.width || !bounds.height || (!x && !y)) return;
    move(slot.id, { x: slot.x + 100 * x / bounds.width, y: slot.y + 100 * y / bounds.height });
    setActiveId(slot.id);
    setPlacing(false);
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
      <DragDropProvider sensors={pitchSensors} onDragEnd={finishDrag}>
        <div
          ref={pitchRef}
          role="group"
          aria-label="Starting XI positions"
          onClick={place}
          className={`relative isolate min-w-0 ${placing ? "cursor-crosshair" : ""}`}
        >
          <Pitch />
          {slots.map((slot) => {
            const occupant = team?.players.find(({ id }) => id === slot.playerId);
            return (
              <PitchMarker
                key={slot.id}
                slot={slot}
                occupant={occupant}
                selected={slot.id === active.id}
                onSelect={() => { setActiveId(slot.id); setPlacing(false); }}
                onNudge={(event) => nudge(event, slot)}
              />
            );
          })}
        </div>

      </DragDropProvider>

      <div className="grid gap-5">
        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Starting XI</h2>
              <span className="font-mono text-sm text-muted-foreground">{slots.filter((slot) => team?.players.some(({ id }) => id === slot.playerId)).length}/11</span>
            </div>
            {error && <p role="alert" className="text-sm text-red-800">Local squads could not be loaded.</p>}
            <label className="block text-sm font-semibold">
              Lineup team
              <select className={field} value={team?.id ?? ""} disabled={!teamOptions.length} onChange={(event) => chooseTeam(event.target.value)}>
                <option value="">{teams ? "Select a team" : error ? "Teams unavailable" : "Loading teams..."}</option>
                {teamOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            {teams?.length === 0 && <Link href="/teams" className="inline-block text-sm font-semibold underline underline-offset-4">Create a team</Link>}
            <label className="block text-sm font-semibold">
              Formation
              <select className={field + " font-mono"} value={formation} onChange={(event) => {
                changeFormation(event.target.value as Formation);
                setPlacing(false);
              }}>
                {(Object.keys(formations) as Formation[]).map((preset) => <option key={preset}>{preset}</option>)}
              </select>
            </label>
            <button type="button" className="min-h-11 text-sm font-semibold underline underline-offset-4" onClick={() => { changeFormation(formation); setPlacing(false); }}>
              Reset positions
            </button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3">
            <h2 className="text-lg font-bold">{active.id === 0 ? "Goalkeeper slot" : `Slot ${active.id + 1}`}</h2>
            <label className="block text-sm font-semibold">
              Player
              <select className={field} disabled={!team?.players.length} value={player?.id ?? ""} onChange={(event) => assign(active.id, event.target.value || undefined)}>
                <option value="">Unassigned</option>
                {team?.players.map((item) => (
                  <option key={item.id} value={item.id}>{item.number} - {item.name} ({item.position}){substitutes.includes(item.id) ? " / Substitute" : ""}</option>
                ))}
              </select>
            </label>
            {player?.role && player.role !== "None" && <p className="text-sm font-semibold">{player.role}</p>}
            <button type="button" aria-pressed={placing} className="min-h-11 rounded-md border border-border px-3 text-sm font-semibold hover:bg-background aria-pressed:bg-forest aria-pressed:text-white" onClick={() => setPlacing(!placing)}>
              {placing ? "Cancel move" : "Move position"}
            </button>
            <p role="status" className="text-sm text-muted-foreground">
              {placing ? "Choose a new spot on the pitch." : "Select a slot to assign a player. Drag a slot or use its arrow keys to move it."}
            </p>
          </CardContent>
        </Card>
        <SubstitutesCard team={team} />
        <MatchDetailsCard team={team} />
        <ProjectControls team={team} opponentBadge={opponentBadge} allowNew />
        <Link href="/templates" className="inline-flex min-h-11 items-center gap-2 justify-self-start rounded-md bg-forest px-4 text-sm font-bold text-white hover:bg-[#244d37]">
          Preview matchday graphic <HugeiconsIcon icon={ArrowRight01Icon} size={17} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
