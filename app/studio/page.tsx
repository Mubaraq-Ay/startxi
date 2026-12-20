import type { Metadata } from "next";
import { SectionIntro } from "@/components/section-intro";
import { PitchPreview } from "@/components/pitch-preview";

export const metadata: Metadata = { title: "Lineup Studio" };

export default function StudioPage() {
  return (
    <>
      <SectionIntro title="Lineup Studio" description="Arrange your starting XI and prepare your matchday graphic." />
      <figure className="max-w-[390px]">
        <PitchPreview />
        <figcaption className="mt-2.5 text-sm text-muted-foreground"><span className="font-mono">4-3-3</span> formation preview</figcaption>
      </figure>
    </>
  );
}
