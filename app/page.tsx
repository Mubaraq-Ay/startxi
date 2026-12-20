import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { PitchPreview } from "@/components/pitch-preview";
import { Card, CardContent } from "@/components/ui/card";

export default function HomePage() {
  return (
    <>
      <section className="grid items-center gap-[clamp(1.5rem,5vw,4.75rem)] rounded-2xl bg-forest p-[clamp(1.75rem,6vw,4.75rem)] text-[#f8fbf2] min-[42rem]:grid-cols-[1fr_0.9fr]">
        <div>
          <p className="text-xs font-bold tracking-[0.17em] text-accent uppercase">Football lineup studio</p>
          <h1 className="mt-4 mb-5 text-[clamp(2.8rem,8.4vw,7.4rem)] leading-[0.88] font-black tracking-[-0.085em]">
            Own<br />matchday<span className="text-accent">.</span>
          </h1>
          <p className="text-[clamp(1rem,2vw,1.23rem)] text-[#cfddcf]">Build your team. Set your lineup.</p>
          <Link href="/studio" className="mt-7 inline-flex items-center gap-4 rounded-md bg-accent px-4 py-3 text-sm font-bold text-forest hover:bg-[#ebffa5] focus-visible:outline-accent">
            Open Lineup Studio <HugeiconsIcon icon={ArrowRight01Icon} size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="w-full max-w-[350px] min-[42rem]:justify-self-end">
          <PitchPreview />
        </div>
      </section>
      <section aria-labelledby="recent-heading" className="mt-[clamp(2rem,5vw,3.5rem)]">
        <h2 id="recent-heading" className="mb-4 text-[clamp(1.6rem,3vw,2.25rem)] font-bold tracking-[-0.055em]">Recent projects</h2>
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-muted-foreground">No lineup projects yet.</p>
            <Link href="/teams" className="inline-flex items-center gap-1 text-sm font-bold underline underline-offset-4">
              Explore teams <HugeiconsIcon icon={ArrowRight01Icon} size={16} aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
