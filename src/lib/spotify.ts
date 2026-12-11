import "server-only";

// Reads what you're playing on Spotify. Needs three values in .env.local (and on your host):
// SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN. Setup steps are in the README.

export type Track = {
  playing: boolean; // false = nothing on right now, so this is the last thing you played
  title: string;
  artist: string;
  image: string | null; // album art
  url: string; // the song on open.spotify.com
};

const env = () => {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = process.env;
  return id && secret ? { id, secret, refresh } : null;
};

export const spotifyClient = () => {
  const e = env();
  return e ? { id: e.id, secret: e.secret } : null;
};

export const spotifyEnabled = () => Boolean(env()?.refresh);

// Where Spotify sends you back during setup. Must match the Redirect URI in your Spotify app exactly.
// Spotify only accepts 127.0.0.1 (not "localhost") for local addresses, so the host is always 127.0.0.1.
export function callbackUrl(request: Request) {
  const url = new URL("/api/spotify/callback", request.url);
  url.hostname = "127.0.0.1";
  return url.href;
}

// Swaps a code (from the setup page) or a refresh token for tokens.
export async function requestToken(body: Record<string, string>) {
  const client = spotifyClient();
  if (!client) throw new Error("SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET are not set");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${client.id}:${client.secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Spotify token request failed: ${res.status} ${await res.text()}`);
  return (await res.json()) as { access_token: string; refresh_token?: string; expires_in: number };
}

// Access tokens last an hour; keep one around instead of asking for a new one on every request.
let cached: { token: string; expires: number } | null = null;

async function accessToken() {
  if (cached && cached.expires > Date.now() + 60_000) return cached.token;
  const refresh = env()?.refresh;
  if (!refresh) throw new Error("SPOTIFY_REFRESH_TOKEN is not set");
  const data = await requestToken({ grant_type: "refresh_token", refresh_token: refresh });
  cached = { token: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return cached.token;
}

type SpotifyTrack = {
  name: string;
  artists: { name: string }[];
  album: { images: { url: string; width: number }[] };
  external_urls: { spotify: string };
};

function toTrack(t: SpotifyTrack, playing: boolean): Track {
  // images come largest first; take the smallest one that is still at least 128px
  const images = [...t.album.images].sort((a, b) => a.width - b.width);
  const image = images.find((i) => i.width >= 128) ?? images.at(-1);
  return {
    playing,
    title: t.name,
    artist: t.artists.map((a) => a.name).join(", "),
    image: image?.url ?? null,
    url: t.external_urls.spotify,
  };
}

async function api(path: string) {
  return fetch(`https://api.spotify.com/v1${path}`, {
    headers: { Authorization: `Bearer ${await accessToken()}` },
    cache: "no-store",
  });
}

// What's playing now, or the last song you played. null if Spotify isn't set up or can't be reached.
export async function getNowPlaying(): Promise<Track | null> {
  if (!spotifyEnabled()) return null;
  try {
    const now = await api("/me/player/currently-playing");
    if (now.status === 200) {
      const data = await now.json();
      // podcasts and ads have no track details, so fall through to the last song
      if (data?.item?.type === "track") return toTrack(data.item, Boolean(data.is_playing));
    }

    const recent = await api("/me/player/recently-played?limit=1");
    if (recent.ok) {
      const item = (await recent.json())?.items?.[0]?.track;
      if (item) return toTrack(item, false);
    }
  } catch (error) {
    console.error(error);
  }
  return null;
}
