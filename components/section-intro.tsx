export function SectionIntro({ title, description }: { title: string; description: string }) {
  return (
    <header className="mb-7">
      <h1 className="mb-3 text-[clamp(2.6rem,7vw,5rem)] leading-[1.05] font-bold tracking-[-0.055em]">{title}</h1>
      <p className="text-muted-foreground">{description}</p>
    </header>
  );
}
