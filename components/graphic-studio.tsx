"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Download01Icon } from "@hugeicons/core-free-icons";
import { GraphicFrame } from "@/components/graphic-frame";
import { downloadLineupPng } from "@/lib/graphic-export";
import { graphicFormats, type GraphicFormat } from "@/lib/graphic-formats";
import { LineupGraphic } from "@/components/lineup-graphic";
import { ProjectControls } from "@/components/project-controls";
import { projectRoster } from "@/lib/lineup-project";
import { Card, CardContent } from "@/components/ui/card";
import { templates, type GraphicStyle } from "@/lib/graphic-style";
import { sampleMatch, sampleSlots, sampleSubstitutes, sampleTeam } from "@/lib/sample-lineup";
import type { Team } from "@/lib/squad";
import { useStudio } from "@/lib/studio-store";
import { listTeams } from "@/lib/team-storage";

const field = "mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm";

export function GraphicStudio() {
  const captureRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  const [exportError, setExportError] = useState(false);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { teamId, slots, substitutes, match, formation, graphicStyle, projectTeam, projectOpponent, projectName, updateGraphicStyle } = useStudio();
  const team = projectRoster(teams.find(({ id }) => id === teamId), projectTeam);
  const previewTeam = team ?? sampleTeam;
  const opponentName = match.opponent.trim().toLowerCase();
  const opponent = teams.find(({ id, name }) => id !== teamId && name.toLowerCase() === opponentName);
  const opponentBadge = opponent?.badge || (projectOpponent?.name.trim().toLowerCase() === opponentName ? projectOpponent.badge : undefined);
  const format = graphicStyle.format ?? "4:5";
  const selected = templates.find(({ id }) => id === graphicStyle.template) ?? templates[0];

  useEffect(() => {
    let active = true;
    listTeams().then((saved) => {
      if (active) setTeams(saved);
    }).catch(() => {
      if (active) setError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  async function exportPng() {
    const graphic = captureRef.current;
    if (!graphic || exporting) return;
    setExporting(true);
    setExportError(false);
    setExportMessage("");
    try {
      await downloadLineupPng(graphic, format, projectName || `${previewTeam.name} lineup`);
      setExportMessage("PNG ready. Check your downloads.");
    } catch {
      setExportError(true);
      setExportMessage("The PNG could not be generated. Check that your images have loaded and try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{selected.name} preview</h2>
          {loading ? (
            <span className="text-sm text-muted-foreground">Loading lineup...</span>
          ) : (
            <span className="text-sm text-muted-foreground">{team ? team.name : "Sample lineup"}</span>
          )}
        </div>
        {error && <p role="alert" className="mb-3 text-sm text-red-800">Local squads could not be loaded.</p>}
        <div className="overflow-hidden rounded-xl border border-border">
          <GraphicFrame captureRef={captureRef} format={format} template={graphicStyle.template} primary={graphicStyle.primary || previewTeam.primary}>
            <LineupGraphic
              team={previewTeam}
              opponentBadge={opponentBadge}
              match={team ? match : sampleMatch}
              slots={team ? slots : sampleSlots}
              substitutes={team ? substitutes : sampleSubstitutes}
              formation={team ? formation : "4-3-3"}
              style={graphicStyle}
            />
          </GraphicFrame>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" disabled={loading || exporting} onClick={exportPng} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-forest px-4 text-sm font-bold text-white hover:bg-[#244d37] disabled:opacity-50">
            <HugeiconsIcon icon={Download01Icon} size={17} aria-hidden="true" />
            {exporting ? "Preparing PNG..." : "Download PNG"}
          </button>
          <span className="font-mono text-xs text-muted-foreground">{graphicFormats[format].width} x {graphicFormats[format].height} px</span>
        </div>
        {exportMessage && (
          <p role={exportError ? "alert" : "status"} className={`mt-3 text-sm ${exportError ? "text-red-800" : "text-muted-foreground"}`}>{exportMessage}</p>
        )}
      </div>

      <div className="grid gap-4">
        <Card>
          <CardContent>
            <h2 className="mb-3 text-lg font-bold">Graphic style</h2>
            <ul className="grid gap-2">
              {templates.map(({ id, name, description }) => (
                <li key={id}>
                  <button type="button" disabled={exporting} aria-pressed={id === graphicStyle.template} className="block w-full rounded-md border border-border px-3 py-2.5 text-left hover:bg-background aria-pressed:border-forest aria-pressed:bg-background" onClick={() => updateGraphicStyle({ template: id })}>
                    <span className="block text-sm font-bold">{name}</span>
                    <span className="block text-xs text-muted-foreground">{description}</span>
                  </button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4">
            <h2 className="text-lg font-bold">Customize graphic</h2>
            <label className="block text-sm font-semibold">
              Aspect ratio
              <select className={field + " font-mono"} disabled={exporting} value={format} onChange={(event) => updateGraphicStyle({ format: event.target.value as GraphicFormat })}>
                {(Object.keys(graphicFormats) as GraphicFormat[]).map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap items-end gap-4">
              <label className="block text-sm font-semibold">
                Primary colour
                <input type="color" disabled={exporting} className="mt-1 block h-10 w-14" value={graphicStyle.primary || previewTeam.primary} onChange={(event) => updateGraphicStyle({ primary: event.target.value })} />
              </label>
              <label className="block text-sm font-semibold">
                Secondary colour
                <input type="color" disabled={exporting} className="mt-1 block h-10 w-14" value={graphicStyle.secondary || previewTeam.secondary} onChange={(event) => updateGraphicStyle({ secondary: event.target.value })} />
              </label>
            </div>
            {(graphicStyle.primary || graphicStyle.secondary) && (
              <button type="button" disabled={exporting} className="text-sm font-semibold underline underline-offset-4" onClick={() => updateGraphicStyle({ primary: "", secondary: "" })}>
                Reset team colours
              </button>
            )}
            <label className="flex min-h-10 items-center gap-2 text-sm font-semibold">
              <input type="checkbox" disabled={exporting} checked={graphicStyle.showBadges} onChange={(event) => updateGraphicStyle({ showBadges: event.target.checked })} />
              Show team badges
            </label>
            <label className="block text-sm font-semibold">
              Typography
              <select className={field} disabled={exporting} value={graphicStyle.type} onChange={(event) => updateGraphicStyle({ type: event.target.value as GraphicStyle["type"] })}>
                <option value="standard">Template default</option>
                <option value="compact">Compact headline</option>
                <option value="wide">Wide uppercase</option>
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Pitch appearance
              <select className={field} disabled={exporting} value={graphicStyle.pitch} onChange={(event) => updateGraphicStyle({ pitch: event.target.value as GraphicStyle["pitch"] })}>
                <option value="template">Template default</option>
                <option value="green">Green grass</option>
                <option value="dark">Dark slate</option>
                <option value="light">Light chalk</option>
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Player cards
              <select className={field} disabled={exporting} value={graphicStyle.markers} onChange={(event) => updateGraphicStyle({ markers: event.target.value as GraphicStyle["markers"] })}>
                <option value="portraits">Player portraits</option>
                <option value="numbers">Number circles</option>
                <option value="labels">Nameplates</option>
              </select>
            </label>
          </CardContent>
        </Card>

        <ProjectControls team={team} opponentBadge={opponentBadge} />

        <Link href="/studio" className="inline-flex min-h-11 items-center gap-2 justify-self-start rounded-md bg-forest px-4 text-sm font-bold text-white hover:bg-[#244d37]">
          Back to Lineup Studio <HugeiconsIcon icon={ArrowRight01Icon} size={17} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
