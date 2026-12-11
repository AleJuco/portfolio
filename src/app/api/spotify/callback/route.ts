import { callbackUrl, requestToken } from "@/lib/spotify";

// Spotify sends you back here after /api/spotify/login. Shows the refresh token to paste into .env.local. Local only.
export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (!code) return new Response(`Spotify didn't allow access: ${url.searchParams.get("error") ?? "no code"}`);

  try {
    const { refresh_token } = await requestToken({
      grant_type: "authorization_code",
      code,
      redirect_uri: callbackUrl(request),
    });
    return new Response(
      `Add this line to .env.local (and to your host's environment variables), then restart the dev server:\n\nSPOTIFY_REFRESH_TOKEN=${refresh_token}\n`,
      { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return new Response(String(error), { status: 500 });
  }
}
