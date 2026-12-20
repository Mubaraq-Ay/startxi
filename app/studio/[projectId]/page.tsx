import type { Metadata } from "next";
import { SectionIntro } from "@/components/section-intro";
import { ProjectStudio } from "@/components/project-studio";

export const metadata: Metadata = { title: "Lineup Studio" };

export default async function SavedStudioPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return (
    <>
      <SectionIntro title="Lineup Studio" description="Set your starting XI, pick substitutes, and add match details." />
      <ProjectStudio projectId={projectId} />
    </>
  );
}
