import type { Metadata } from "next";
import { SectionIntro } from "@/components/section-intro";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <>
      <SectionIntro title="Templates" description="Browse graphic styles for your matchday lineup." />
      <Card>
        <CardContent><p className="text-muted-foreground">Graphic templates arrive in Milestone 5.</p></CardContent>
      </Card>
    </>
  );
}
