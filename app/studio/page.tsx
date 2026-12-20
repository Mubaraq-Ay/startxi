import type { Metadata } from "next";
import { SectionIntro } from "@/components/section-intro";
import { LineupPitch } from "@/components/lineup-pitch";

export const metadata: Metadata = { title: "Lineup Studio" };

export default function StudioPage() {
  return (
    <>
      <SectionIntro title="Lineup Studio" description="Set your starting XI, pick substitutes, and add match details." />
      <LineupPitch />
    </>
  );
}
