import { validFootballId } from "@/lib/football/provider";
import { footballError, getSquad } from "@/lib/football/server";

export async function GET(_request: Request, { params }: { params: Promise<{ clubId: string }> }) {
  const { clubId } = await params;
  if (!validFootballId(clubId)) return Response.json({ error: "Invalid club ID." }, { status: 400 });

  try {
    const squad = await getSquad(clubId);
    if (!squad?.players.length) {
      return Response.json({ error: "No squad is available for this club." }, { status: 404 });
    }
    return Response.json({ squad });
  } catch (error) {
    return footballError(error);
  }
}
