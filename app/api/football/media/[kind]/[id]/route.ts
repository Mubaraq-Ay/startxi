import { validFootballId } from "@/lib/football/provider";

const maxBytes = 512 * 1024;
const kinds = { team: "teams", player: "players" } as const;

export async function GET(_request: Request, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  if ((kind !== "team" && kind !== "player") || !validFootballId(id)) return new Response(null, { status: 400 });

  try {
    const upstream = await fetch(`https://media.api-sports.io/football/${kinds[kind]}/${id}.png`, {
      redirect: "error",
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 86400 },
    });
    if (!upstream.ok || !upstream.body || upstream.headers.get("content-type")?.split(";")[0] !== "image/png") {
      return new Response(null, { status: 404 });
    }
    const reader = upstream.body.getReader();
    const chunks: Uint8Array[] = [];
    let length = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > maxBytes) {
        await reader.cancel();
        return new Response(null, { status: 404 });
      }
      chunks.push(value);
    }
    const png = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      png.set(chunk, offset);
      offset += chunk.length;
    }
    return new Response(png, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
