import { graphicFormats, type GraphicFormat } from "./graphic-formats";

export async function downloadLineupPng(node: HTMLDivElement, format: GraphicFormat, title: string): Promise<void> {
  const { width, height } = graphicFormats[format];
  await document.fonts.ready;
  await Promise.all(Array.from(node.querySelectorAll("img"), (image) => image.decode()));

  const { toBlob } = await import("html-to-image");
  const png = await toBlob(node, {
    canvasWidth: width,
    canvasHeight: height,
    pixelRatio: 1,
    preferredFontFormat: "woff2",
  });
  if (!png || !png.size) throw new Error("The PNG could not be generated.");

  const slug = title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);
  const url = URL.createObjectURL(png);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slug || "startxi-lineup"}-${format.replace(":", "x")}.png`;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
