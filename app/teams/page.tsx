import type { Metadata } from "next";
import { SectionIntro } from "@/components/section-intro";
import { TeamManager } from "@/components/team-manager";

export const metadata: Metadata = { title: "Teams" };

export default function TeamsPage() {
  return (
    <>
      <SectionIntro title="Teams" description="Manage your teams and reusable squads." />
      <TeamManager />
    </>
  );
}
