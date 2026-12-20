"use client";

import { useState, type FormEvent } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { importedClubId, makeImportedTeam, prepareImportedSquad } from "@/lib/football/import-squad";
import type { FootballClub, FootballSquad } from "@/lib/football/provider";
import type { Player, Team } from "@/lib/squad";

const button = "inline-flex min-h-10 items-center justify-center rounded-md border border-border px-3 text-sm font-semibold hover:bg-background disabled:opacity-50";
const primary = "inline-flex min-h-10 items-center justify-center rounded-md bg-forest px-4 text-sm font-bold text-white hover:bg-[#244d37] disabled:opacity-50";

async function requestData<T>(url: string): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  const payload = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(payload.error ?? "Club import is temporarily unavailable.");
  return payload;
}

async function downloadImage(path: string): Promise<string> {
  if (!path) return "";
  try {
    const response = await fetch(path, { signal: AbortSignal.timeout(7500) });
    if (!response.ok) return "";
    const image = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => resolve("");
      reader.readAsDataURL(image);
    });
  } catch {
    return "";
  }
}

async function importSquad(squad: FootballSquad): Promise<{ team: Team; notes: string }> {
  const { players, provisional, omitted } = prepareImportedSquad(squad);
  const badgeRequest = downloadImage(squad.club.badge);
  const entries: Player[] = [];
  for (let offset = 0; offset < players.length; offset += 8) {
    const batch = await Promise.all(players.slice(offset, offset + 8).map(async (player): Promise<Player> => ({
      ...player, role: "None", photo: await downloadImage(player.photo),
    })));
    entries.push(...batch);
  }
  const badge = await badgeRequest;
  const missingPhotos = entries.filter((player) => !player.photo).length;
  const notes = [
    `${entries.length} players imported.`,
    provisional ? `${provisional} provisional jersey numbers assigned. Edit them in the squad as needed.` : "",
    omitted ? `${omitted} players skipped because all jersey numbers were used.` : "",
    !badge || missingPhotos ? "Some images were unavailable. You can upload them in Teams." : "",
  ].filter(Boolean).join(" ");
  return { team: makeImportedTeam(squad, badge, entries), notes };
}

export function ClubImport({
  teamIds, onCancel, onOpen, onImport, onBusyChange,
}: {
  teamIds: string[];
  onCancel: () => void;
  onOpen: (id: string) => void;
  onImport: (team: Team, notes: string) => Promise<void>;
  onBusyChange: (busy: boolean) => void;
}) {
  const [clubs, setClubs] = useState<FootballClub[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [importing, setImporting] = useState("");
  const [error, setError] = useState("");
  const busy = searching || Boolean(importing);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const name = String(new FormData(event.currentTarget).get("club") ?? "").trim();
    if (name.length < 3) {
      setError("Enter at least three characters.");
      return;
    }
    setSearching(true);
    onBusyChange(true);
    setClubs(null);
    setError("");
    try {
      setClubs((await requestData<{ clubs: FootballClub[] }>(`/api/football/clubs?q=${encodeURIComponent(name)}`)).clubs);
    } catch (failure) {
      setError(failure instanceof Error && failure.name === "Error" ? failure.message : "Search timed out. Try again.");
    } finally {
      setSearching(false);
      onBusyChange(false);
    }
  }

  async function addClub(club: FootballClub) {
    if (busy) return;
    setImporting(club.id);
    onBusyChange(true);
    setError("");
    try {
      const { squad } = await requestData<{ squad: FootballSquad }>(`/api/football/clubs/${club.id}/squad`);
      const { team, notes } = await importSquad(squad);
      await onImport(team, notes);
    } catch (failure) {
      setError(failure instanceof Error && failure.name === "Error" ? failure.message : "Squad import timed out. Try again.");
    } finally {
      setImporting("");
      onBusyChange(false);
    }
  }

  return (
    <Card>
      <CardContent>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Import a club</h2>
          <button type="button" className={button} disabled={busy} onClick={onCancel}>Cancel</button>
        </div>
        <form onSubmit={search} className="flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 basis-44 text-sm font-semibold">
            Club name
            <input name="club" required minLength={3} maxLength={80} disabled={busy} className="mt-1 block min-h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
          </label>
          <button type="submit" className={primary} disabled={busy}>{searching ? "Searching..." : "Search"}</button>
        </form>
        {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
        {importing && <p role="status" className="mt-3 text-sm text-muted-foreground">Retrieving squad and saving images...</p>}
        {clubs?.length === 0 && <p role="status" className="mt-3 text-sm text-muted-foreground">No clubs found.</p>}
        {!!clubs?.length && (
          <ul aria-label="Club search results" className="mt-4 divide-y divide-border border-y border-border">
            {clubs.map((club) => {
              const id = importedClubId(club.id);
              const exists = teamIds.includes(id);
              return (
                <li className="flex flex-wrap items-center justify-between gap-2 py-2.5" key={club.id}>
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold">{club.name}</p>
                    {club.country && <p className="text-xs text-muted-foreground">{club.country}</p>}
                  </div>
                  <button type="button" className={button} disabled={busy} onClick={() => exists ? onOpen(id) : void addClub(club)}>
                    {exists ? "Open team" : importing === club.id ? "Importing..." : "Import squad"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
