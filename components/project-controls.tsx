"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { captureProject } from "@/lib/lineup-project";
import { saveProject } from "@/lib/project-storage";
import type { Team } from "@/lib/squad";
import { useStudio } from "@/lib/studio-store";

export function ProjectControls({
  team, opponentBadge, allowNew = false,
}: {
  team?: Team;
  opponentBadge?: string;
  allowNew?: boolean;
}) {
  const id = useId();
  const router = useRouter();
  const projectName = useStudio((state) => state.projectName);
  const match = useStudio((state) => state.match);
  const [name, setName] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const opponent = match.opponent.trim();
  const defaultName = team ? (opponent ? `${team.name} vs ${opponent}` : `${team.name} lineup`) : "";

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!team || saving) return;
    const title = (name ?? projectName).trim() || defaultName.slice(0, 100);
    const { projectId, teamId, formation, slots, substitutes, match, graphicStyle, markSaved } = useStudio.getState();
    const draft = { teamId, formation, slots, substitutes, match, graphicStyle };
    const projectIdToSave = projectId ?? crypto.randomUUID();
    setSaving(true);
    setError("");
    setStatus("");
    try {
      await saveProject({
        id: projectIdToSave, name: title, updatedAt: Date.now(), draft,
        team: captureProject(team, draft), opponentBadge,
      });
      markSaved(projectIdToSave, title);
      setStatus("Project saved on this device.");
    } catch {
      setError("The project could not be saved. Check available browser storage and try again.");
    } finally {
      setSaving(false);
    }
  }

  function startNew() {
    setConfirmation(false);
    setName(undefined);
    setStatus("");
    setError("");
    useStudio.getState().resetProject();
    router.push("/studio");
  }

  return (
    <Card>
      <CardContent>
        <h2 className="mb-3 text-lg font-bold">Lineup project</h2>
        <form onSubmit={save} className="space-y-3">
          <label htmlFor={id} className="block text-sm font-semibold">Project name</label>
          <input
            id={id}
            maxLength={100}
            value={name ?? projectName}
            placeholder={defaultName}
            disabled={!team || saving}
            onChange={(event) => { setName(event.target.value); setStatus(""); }}
            className="block min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={!team || saving} className="min-h-11 rounded-md bg-forest px-4 text-sm font-bold text-white hover:bg-[#244d37] disabled:opacity-50">
              {saving ? "Saving..." : "Save project"}
            </button>
            {allowNew && <button type="button" disabled={saving} onClick={() => setConfirmation(true)} className="min-h-11 rounded-md border border-border px-3 text-sm font-semibold hover:bg-background disabled:opacity-50">
              New project
            </button>}
          </div>
          {status && <p role="status" className="text-sm text-muted-foreground">{status}</p>}
          {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
          {!team && <p className="text-sm text-muted-foreground">Select a lineup team to save a project.</p>}
        </form>
        <ConfirmDialog
          open={confirmation}
          title="Start a new project?"
          message="Any unsaved changes to the current lineup will be discarded."
          confirmLabel="Start new"
          busy={false}
          error=""
          onCancel={() => setConfirmation(false)}
          onConfirm={startNew}
        />
      </CardContent>
    </Card>
  );
}
