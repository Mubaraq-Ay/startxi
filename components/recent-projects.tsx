"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Card, CardContent } from "@/components/ui/card";
import type { ProjectSummary } from "@/lib/lineup-project";
import { recentProjects } from "@/lib/project-storage";

export function RecentProjects() {
  const [projects, setProjects] = useState<ProjectSummary[]>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    recentProjects().then((items) => {
      if (active) setProjects(items);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);

  return (
    <Card>
      <CardContent>
        {error ? <p role="alert" className="text-sm text-red-800">Recent projects could not be loaded.</p> : !projects ? (
          <p role="status" className="text-muted-foreground">Loading projects...</p>
        ) : projects.length ? (
          <ul className="divide-y divide-border">
            {projects.map((project) => (
              <li key={project.id}>
                <Link href={`/studio/${project.id}`} className="flex min-h-14 items-center justify-between gap-3 rounded-sm py-2 hover:text-muted-foreground">
                  <span className="min-w-0">
                    <span className="block break-words font-semibold">{project.name}</span>
                    <span className="block break-words text-sm text-muted-foreground">{project.teamName}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <time dateTime={new Date(project.updatedAt).toISOString()} className="hidden font-mono text-xs text-muted-foreground sm:inline">
                      {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(project.updatedAt)}
                    </time>
                    <HugeiconsIcon icon={ArrowRight01Icon} size={18} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-muted-foreground">No lineup projects yet.</p>
            <Link href="/teams" className="inline-flex items-center gap-1 text-sm font-bold underline underline-offset-4">
              Explore teams <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
