import { callbackUrl, spotifyClient } from "@/lib/spotify";

// One-time setup, local only: open http://localhost:3000/api/spotify/login while `npm run dev` is running.
// It sends you to Spotify to allow access, and the callback page shows your SPOTIFY_REFRESH_TOKEN.
export function GET(request: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });

  const client = spotifyClient();
  if (!client) {
    return new Response("Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env.local, then restart `npm run dev`.", {
      status: 500,
    });
  }

  const authorize = new URL("https://accounts.spotify.com/authorize");
  authorize.search = new URLSearchParams({
    client_id: client.id,
    response_type: "code",
    redirect_uri: callbackUrl(request),
    scope: "user-read-currently-playing user-read-recently-played",
  }).toString();
  return Response.redirect(authorize);
}
