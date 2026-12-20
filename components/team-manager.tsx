"use client";

import { useEffect, useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { ClubImport } from "@/components/club-import";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { categories, positions, roles, savePlayer, type Player, type Team, type TeamDetails } from "@/lib/squad";
import { listTeams, updateTeam } from "@/lib/team-storage";

const button = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm font-semibold hover:bg-background disabled:opacity-50";
const primaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 text-sm font-bold text-white hover:bg-[#244d37] disabled:opacity-50";
const field = "mt-1 block min-h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm";
const label = "block text-sm font-semibold";
const validImages = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];

type Editor = { kind: "import" } | { kind: "team"; team?: Team } | { kind: "player"; team: Team; player?: Player };

async function readImage(form: FormData, previous: string): Promise<string> {
  const file = form.get("image");
  if (!(file instanceof File) || !file.size) return form.has("remove-image") ? "" : previous;
  if (!validImages.includes(file.type) || file.size > 5 * 1024 * 1024) {
    throw new Error("Choose a PNG, JPEG, WebP, GIF or AVIF image up to 5 MB.");
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(file);
  });
}

function ImageField({ title, current }: { title: string; current?: string }) {
  return (
    <div>
      <label className={label}>
        {title}
        <input className={field} name="image" type="file" accept={validImages.join(",")} />
      </label>
      {current && <label className="mt-2 flex items-center gap-2 text-sm"><input name="remove-image" type="checkbox" /> Remove current image</label>}
    </div>
  );
}

function Avatar({ image, name, color }: { image: string; name: string; color?: string }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-forest text-sm font-bold text-white" style={{ backgroundColor: image ? color : undefined }}>
      {image ? (
        // Local data URLs are already stored at their original resolution.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="size-full object-contain" />
      ) : (name.slice(0, 2).toUpperCase())}
    </span>
  );
}

export function TeamManager() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [pendingRemoval, setPendingRemoval] = useState<{ team: Team; player?: Player } | null>(null);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [importStatus, setImportStatus] = useState("");
  const selected = teams.find(({ id }) => id === selectedId) ?? teams[0];

  useEffect(() => {
    let active = true;
    listTeams().then((saved) => {
      if (active) {
        setTeams(saved.sort((a, b) => a.name.localeCompare(b.name)));
        setReady(true);
      }
    }).catch(() => {
      if (active) setError("Local storage could not be opened. Reload to try again.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  function openEditor(next: Editor | null) {
    setError("");
    setImportStatus("");
    setEditor(next);
  }

  async function persist(id: string, change: (team?: Team) => Team | undefined) {
    const result = await updateTeam(id, change);
    setTeams((current) => {
      const others = current.filter((team) => team.id !== id);
      return (result ? [...others, result] : others).sort((a, b) => a.name.localeCompare(b.name));
    });
    setSelectedId(result?.id ?? "");
  }

  async function run(operation: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await operation();
      setEditor(null);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Local storage could not save the change.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || editor.kind === "import" || busy) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    void run(async () => {
      if (!name) throw new Error("Enter a name.");
      if (editor.kind === "team") {
        const details: TeamDetails = {
          name,
          category: data.get("category") as TeamDetails["category"],
          primary: String(data.get("primary")),
          secondary: String(data.get("secondary")),
          badge: await readImage(data, editor.team?.badge ?? ""),
        };
        const id = editor.team?.id ?? crypto.randomUUID();
        await persist(id, (latest) => {
          if (editor.team && !latest) throw new Error("This team has been deleted.");
          return { ...details, id, players: latest?.players ?? [] };
        });
      } else {
        const player: Player = {
          id: editor.player?.id ?? crypto.randomUUID(),
          name,
          number: Number(data.get("number")),
          position: data.get("position") as Player["position"],
          role: data.get("role") as Player["role"],
          photo: await readImage(data, editor.player?.photo ?? ""),
        };
        await persist(editor.team.id, (latest) => {
          if (!latest) throw new Error("This team has been deleted.");
          if (editor.player && !latest.players.some(({ id }) => id === player.id)) {
            throw new Error("This player has been removed.");
          }
          return savePlayer(latest, player);
        });
      }
    });
  }

  function requestRemoval(team: Team, player?: Player) {
    setError("");
    setPendingRemoval({ team, player });
  }

  function confirmRemoval() {
    if (!pendingRemoval || busy) return;
    const { team, player } = pendingRemoval;
    void run(async () => {
      await persist(team.id, (latest) => {
        if (!player || !latest) return undefined;
        return { ...latest, players: latest.players.filter(({ id }) => id !== player.id) };
      });
      setPendingRemoval(null);
    });
  }

  return (
    <>
      {importStatus && <p role="status" className="mb-4 text-sm text-muted-foreground">{importStatus}</p>}
      {loading && <p role="status" className="text-muted-foreground">Loading teams...</p>}
      {error && !editor && !pendingRemoval && <p role="alert" className="mb-4 text-sm text-red-800">{error}</p>}
      {ready && (
        <div className="grid gap-5 lg:grid-cols-[minmax(220px,1fr)_minmax(0,2.45fr)]">
          <Card>
            <CardContent>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">Your teams</h2>
                <button type="button" className={primaryButton} disabled={busy} onClick={() => openEditor({ kind: "team" })}>
                  <HugeiconsIcon icon={Add01Icon} size={17} aria-hidden="true" /> New team
                </button>
              </div>
              <button type="button" className={button + " mb-4 w-full"} disabled={busy} onClick={() => openEditor({ kind: "import" })}>Import a club</button>
              {teams.length ? (
                <ul className="space-y-2">
                  {teams.map((team) => (
                    <li key={team.id}>
                      <button type="button" aria-pressed={selected?.id === team.id} disabled={busy} onClick={() => { setSelectedId(team.id); openEditor(null); }} className="flex w-full items-center gap-3 rounded-md border border-transparent p-2 text-left hover:bg-background aria-pressed:border-border aria-pressed:bg-background">
                        <Avatar image={team.badge} name={team.name} color={team.primary} />
                        <span className="min-w-0">
                          <span className="block break-words font-semibold">{team.name}</span>
                          <span className="block text-xs text-muted-foreground">{team.category}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-muted-foreground">No teams yet.</p>}
            </CardContent>
          </Card>

          {editor?.kind === "import" ? (
            <ClubImport
              teamIds={teams.map(({ id }) => id)}
              onBusyChange={setBusy}
              onCancel={() => openEditor(null)}
              onOpen={(id) => { setSelectedId(id); openEditor(null); }}
              onImport={async (team, notes) => {
                let existed = false;
                await persist(team.id, (latest) => {
                  existed = Boolean(latest);
                  return latest ?? team;
                });
                openEditor(null);
                setImportStatus(existed ? `${team.name} is already in your teams.` : `${team.name}: ${notes}`);
              }}
            />
          ) : editor ? (
            <Card>
              <CardContent>
                <h2 className="mb-4 text-xl font-bold">{editor.kind === "team" ? (editor.team ? "Edit team" : "New team") : (editor.player ? "Edit player" : "Add player")}</h2>
                <form key={editor.kind === "team" ? (editor.team?.id ?? "new-team") : (editor.player?.id ?? "new-player")} onSubmit={submit} className="space-y-4">
                  <fieldset disabled={busy} className="space-y-4">
                    <label className={label}>
                      {editor.kind === "team" ? "Team name" : "Player name"}
                      <input name="name" required maxLength={80} defaultValue={editor.kind === "team" ? editor.team?.name : editor.player?.name} className={field} />
                    </label>
                    {editor.kind === "team" ? (
                      <>
                        <label className={label}>Category
                          <select name="category" className={field} defaultValue={editor.team?.category ?? "Club"}>
                            {categories.map((category) => <option key={category}>{category}</option>)}
                          </select>
                        </label>
                        <div className="flex flex-wrap gap-5">
                          <label className={label}>Primary colour<input name="primary" type="color" defaultValue={editor.team?.primary ?? "#10271f"} className="mt-1 block size-10" /></label>
                          <label className={label}>Secondary colour<input name="secondary" type="color" defaultValue={editor.team?.secondary ?? "#d9fa74"} className="mt-1 block size-10" /></label>
                        </div>
                        <ImageField title="Team badge" current={editor.team?.badge} />
                      </>
                    ) : (
                      <>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <label className={label}>Jersey number<input name="number" type="number" min={1} max={99} required defaultValue={editor.player?.number} className={field + " font-mono"} /></label>
                          <label className={label}>Position
                            <select name="position" className={field} defaultValue={editor.player?.position}>
                              {positions.map((position) => <option key={position}>{position}</option>)}
                            </select>
                          </label>
                        </div>
                        <label className={label}>Squad role
                          <select name="role" className={field} defaultValue={editor.player?.role ?? "None"}>
                            {roles.map((role) => <option key={role}>{role}</option>)}
                          </select>
                          <span className="mt-1 block text-xs font-normal text-muted-foreground">Assigning a role transfers it from its current holder.</span>
                        </label>
                        <ImageField title="Player photo" current={editor.player?.photo} />
                      </>
                    )}
                  </fieldset>
                  {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
                  <div className="flex gap-2">
                    <button className={primaryButton} type="submit" disabled={busy}>{busy ? "Saving..." : "Save"}</button>
                    <button className={button} type="button" disabled={busy} onClick={() => openEditor(null)}>Cancel</button>
                  </div>
                </form>
              </CardContent>
            </Card>
          ) : selected && (
            <Card>
              <CardContent>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar image={selected.badge} name={selected.name} color={selected.primary} />
                    <div className="min-w-0">
                      <h2 className="break-words text-xl font-bold">{selected.name}</h2>
                      <p className="text-sm text-muted-foreground">{selected.category}</p>
                      <div className="mt-1 flex gap-1" aria-label="Team colours">
                        <span className="size-3 rounded-full border border-border" style={{ backgroundColor: selected.primary }} />
                        <span className="size-3 rounded-full border border-border" style={{ backgroundColor: selected.secondary }} />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" className={button} disabled={busy} onClick={() => openEditor({ kind: "team", team: selected })}>Edit team</button>
                    <button type="button" className={button + " text-red-800"} disabled={busy} onClick={() => requestRemoval(selected)}>Delete team</button>
                  </div>
                </div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold">Squad <span className="font-mono text-sm font-normal text-muted-foreground">({selected.players.length})</span></h3>
                  <button type="button" className={primaryButton} disabled={busy} onClick={() => openEditor({ kind: "player", team: selected })}>
                    <HugeiconsIcon icon={Add01Icon} size={17} aria-hidden="true" /> Add player
                  </button>
                </div>
                {selected.players.length ? (
                  <ul className="divide-y divide-border border-y border-border">
                    {selected.players.map((player) => (
                      <li key={player.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="w-6 shrink-0 text-center font-mono font-bold">{player.number}</span>
                          <Avatar image={player.photo} name={player.name} />
                          <div className="min-w-0">
                            <p className="break-words font-semibold">{player.name}</p>
                            <p className="text-sm text-muted-foreground">{player.position}{player.role !== "None" && ` / ${player.role}`}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" className={button} aria-label={`Edit ${player.name}`} disabled={busy} onClick={() => openEditor({ kind: "player", team: selected, player })}>Edit</button>
                          <button type="button" className={button + " text-red-800"} aria-label={`Remove ${player.name}`} disabled={busy} onClick={() => requestRemoval(selected, player)}>Remove</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-muted-foreground">No players in this squad yet.</p>}
              </CardContent>
            </Card>
          )}
        </div>
      )}
      <ConfirmDialog
        open={pendingRemoval !== null}
        title={pendingRemoval?.player ? "Remove player?" : "Delete team?"}
        message={pendingRemoval?.player
          ? `Remove ${pendingRemoval.player.name} from ${pendingRemoval.team.name}?`
          : `Delete ${pendingRemoval?.team.name ?? ""} and its entire squad?`}
        confirmLabel={pendingRemoval?.player ? "Remove player" : "Delete team"}
        busy={busy}
        error={pendingRemoval ? error : ""}
        onCancel={() => { setPendingRemoval(null); setError(""); }}
        onConfirm={confirmRemoval}
      />
    </>
  );
}

