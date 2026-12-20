import type { Metadata } from "next";
import { SectionIntro } from "@/components/section-intro";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Teams" };

export default function TeamsPage() {
  return (
    <>
      <SectionIntro title="Teams" description="Manage your teams and reusable squads." />
      <Card>
        <CardContent><p className="text-muted-foreground">Team and squad management arrives in Milestone 2.</p></CardContent>
      </Card>
    </>
  );
}
