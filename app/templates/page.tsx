import type { Metadata } from "next";
import { SectionIntro } from "@/components/section-intro";
import { GraphicStudio } from "@/components/graphic-studio";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <>
      <SectionIntro title="Templates" description="Choose a graphic style for your matchday lineup." />
      <GraphicStudio />
    </>
  );
}
