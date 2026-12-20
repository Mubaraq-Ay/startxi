"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LineupPitch } from "@/components/lineup-pitch";
import { getProject } from "@/lib/project-storage";
import { useStudio } from "@/lib/studio-store";

export function ProjectStudio({ projectId }: { projectId: string }) {
  const [loaded, setLoaded] = useState("");
  const [failed, setFailed] = useState("");

  useEffect(() => {
    let active = true;
    getProject(projectId).then((project) => {
      if (!active) return;
      if (!project) {
        setFailed(projectId);
        return;
      }
      useStudio.getState().loadProject(project);
      setLoaded(projectId);
    }).catch(() => { if (active) setFailed(projectId); });
    return () => { active = false; };
  }, [projectId]);

  if (failed === projectId) {
    return (
      <div>
        <p role="alert" className="mb-3 text-sm text-red-800">This project could not be opened on this device.</p>
        <Link className="text-sm font-semibold underline" href="/">Back to recent projects</Link>
      </div>
    );
  }
  return loaded === projectId ? <LineupPitch /> : <p role="status">Opening project...</p>;
}
