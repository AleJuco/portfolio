import { connection } from "next/server";
import { getNowPlaying } from "@/lib/spotify";

// What you're listening to, for the panel in the top-left of the hero. The panel asks every 30 seconds.
export async function GET() {
  // Always run on each request. Without this, a build made before the Spotify variables were set
  // saves a fixed "null" answer and serves it forever.
  await connection();

  const track = await getNowPlaying();
  return Response.json(track, {
    // lets a CDN answer repeat visitors for a few seconds so Spotify isn't asked once per visitor
    headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30" },
  });
}
