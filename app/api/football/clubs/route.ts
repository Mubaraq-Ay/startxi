import { footballError, searchClubs } from "@/lib/football/server";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim().replace(/\s+/g, " ").toLowerCase() ?? "";
  if (query.length < 3 || query.length > 80 || !/^[\p{L}\p{M}\p{N} .&'’()/-]+$/u.test(query)) {
    return Response.json({ error: "Enter a club name of 3 to 80 characters." }, { status: 400 });
  }
  try {
    return Response.json({ clubs: await searchClubs(query) });
  } catch (error) {
    return footballError(error);
  }
}
