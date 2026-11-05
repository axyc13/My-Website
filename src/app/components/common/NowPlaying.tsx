"use client";

import Link from "next/link";
import Image from "next/image";
import type { Track } from "@/src/app/types/Track";
import { useEffect, useRef, useState } from "react";

function MarqueeTitle({ track }: { track: Track }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const title = titleRef.current;

    if (!container || !title) {
      return;
    }

    let disposed = false;

    function measure() {
      if (disposed || !containerRef.current || !titleRef.current) {
        return;
      }

      const paddingRight =
        parseFloat(window.getComputedStyle(titleRef.current).paddingRight) || 0;
      const titleWidth = titleRef.current.offsetWidth - paddingRight;

      setOverflows(titleWidth > containerRef.current.clientWidth);
    }

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(container);

    document.fonts?.ready.then(measure).catch(() => {});

    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [track.title]);

  return (
    <div
      ref={containerRef}
      className={`group/title min-w-0 overflow-hidden ${
        overflows
          ? "mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
          : ""
      }`}
    >
      <Link
        href={track.url || "#"}
        target="_blank"
        rel="noreferrer"
        className={`flex text-base font-medium text-white hover:text-gray-300 ${
          overflows
            ? "w-max animate-marquee motion-reduce:animate-none group-hover/title:[animation-play-state:paused]"
            : ""
        }`}
        style={
          overflows
            ? {
                animationDuration: `${Math.max(8, track.title.length * 0.35)}s`,
              }
            : undefined
        }
      >
        <span ref={titleRef} className="whitespace-nowrap pr-8">
          {track.title}
        </span>
        {overflows && (
          <span aria-hidden className="whitespace-nowrap pr-8">
            {track.title}
          </span>
        )}
      </Link>
    </div>
  );
}

function TrackContent({ track }: { track: Track | null }) {
  if (!track?.nowPlaying) {
    return (
      <div className="flex items-center gap-4 justify-center">
        <div className="flex h-12 w-12 items-center justify-center bg-gray-800 text-xs text-gray-400">
          ♪
        </div>
        <div className="min-w-0 flex flex-col">
          <p className="text-xs text-gray-400">
            I&apos;m not listening to anything right now!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-8">
      <Image
        src={track.albumArt}
        alt={`${track.album} cover`}
        className="h-14 w-14 object-cover"
        width={48}
        height={48}
      />
      <div className="min-w-0 flex-1 flex flex-col">
        <p className="text-xs text-gray-400">
          I&apos;m Currently Listening To:
        </p>
        <MarqueeTitle track={track} />
        <p className="truncate text-xs text-gray-400">By {track.artist}</p>
      </div>
    </div>
  );
}

export default function NowPlaying() {
  const [track, setTrack] = useState<Track | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function updateTrack() {
      try {
        const response = await fetch("/api/now-playing", {
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as Track | null;

        if (isMounted) {
          setTrack(data);
        }
      } catch {
        // Keeps the current UI state if polling fails.
      }
    }

    updateTrack();

    const interval = setInterval(updateTrack, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <aside className="fixed bottom-8 right-8 z-20 w-[20rem] max-w-[calc(100vw-4rem)] bg-black px-8 py-4 shadow-lg">
      <TrackContent track={track} />
    </aside>
  );
}
