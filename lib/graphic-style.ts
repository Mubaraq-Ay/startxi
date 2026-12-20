import type { GraphicFormat } from "./graphic-formats";

export const templates = [
  { id: "classic", name: "Classic", description: "Club colours and a full-width pitch." },
  { id: "broadcast", name: "Broadcast", description: "A split pitch and numbered team sheet." },
  { id: "minimal", name: "Minimal", description: "An understated, light match graphic." },
  { id: "matchday", name: "Matchday", description: "Oversized type and a bold club-colour header." },
  { id: "tournament", name: "Tournament", description: "A fixture-first layout with paired team marks." },
] as const;

export type TemplateId = (typeof templates)[number]["id"];

export type GraphicStyle = {
  template: TemplateId;
  format: GraphicFormat;
  primary: string;
  secondary: string;
  showBadges: boolean;
  type: "standard" | "compact" | "wide";
  pitch: "template" | "green" | "dark" | "light";
  markers: "numbers" | "portraits" | "labels";
};

export const defaultGraphicStyle: GraphicStyle = {
  template: "classic",
  format: "4:5",
  primary: "",
  secondary: "",
  showBadges: true,
  type: "standard",
  pitch: "template",
  markers: "portraits",
};

export function readableInk(hex: string): string {
  const [red, green, blue] = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.179 ? "#000000" : "#ffffff";
}

