"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Sticker } from "@/components/art/Sticker";
import type { Track } from "@/lib/spotify";
import styles from "./NowPlaying.module.css";

const REFRESH_SECONDS = 30;

// Panel showing what you're listening to on Spotify (or the last thing you played).
// The data comes from /api/spotify/now-playing; setup is in the README.
export function NowPlaying() {
  // undefined = still loading, null = Spotify not set up or nothing played
  const [track, setTrack] = useState<Track | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (document.hidden) return; // don't poll from a background tab
      try {
        const res = await fetch("/api/spotify/now-playing");
        if (alive && res.ok) setTrack(await res.json());
      } catch {
        // keep showing the last track if a check fails
      }
    };
    load();
    const timer = setInterval(load, REFRESH_SECONDS * 1000);
    document.addEventListener("visibilitychange", load);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  const label = track?.playing ? "Listening to:" : track ? "Last played" : "Spotify";

  return (
    <div className={styles.panel} aria-live="polite">
      <div className={styles.header}>
        <span className={styles.emblem}>
          <Sticker name="panda" className="size-full" />
        </span>
        <span className="caption">{label}</span>
        {track?.playing && (
          <span className={styles.bars} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        )}
      </div>

      {track ? (
        <a href={track.url} target="_blank" rel="noreferrer" className={styles.track}>
          <span className={styles.art}>
            {track.image && <Image src={track.image} alt="" width={96} height={96} />}
          </span>
          <span className={styles.text}>
            <span className={styles.title}>{track.title}</span>
            <span className={styles.artist}>{track.artist}</span>
          </span>
        </a>
      ) : (
        <div className={styles.track}>
          <span className={styles.art} />
          <span className={styles.text}>
            <span className={styles.artist}>{track === undefined ? "Loading…" : "Not listening right now"}</span>
          </span>
        </div>
      )}
    </div>
  );
}
