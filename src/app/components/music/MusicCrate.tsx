"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { songs } from "@/src/app/lib/Songs";
import type { DropTarget, Position, Song } from "@/src/app/types/Music";
import SongDetails from "./SongDetails";
import Turntable from "./Turntable";
import VinylCrate from "./VinylCrate";

type ActiveDrag = {
  songId: string;
  pointerId: number;
  offsetX: number;
  offsetY: number;
  size: number;
  startX: number;
  startY: number;
  moved: boolean;
};

export default function MusicCrate() {
  const [activeSong, setActiveSong] = useState<Song | null>(null);
  const [draggingSongId, setDraggingSongId] = useState<string | null>(null);
  const [positions, setPositions] = useState<Record<string, Position>>({});
  const [crateOrder, setCrateOrder] = useState(() =>
    songs.map((song) => song.id),
  );
  const sectionRef = useRef<HTMLElement>(null);
  const recordRef = useRef<HTMLDivElement>(null);
  const crateRef = useRef<HTMLDivElement>(null);
  const activeDragRef = useRef<ActiveDrag | null>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    function syncCenteredRecord() {
      const section = sectionRef.current;
      const record = recordRef.current;

      if (!section || !record) {
        return;
      }

      const sectionBounds = section.getBoundingClientRect();
      const recordBounds = record.getBoundingClientRect();
      const centerPosition: Position = {
        x: recordBounds.left + recordBounds.width / 2 - sectionBounds.left,
        y: recordBounds.top + recordBounds.height / 2 - sectionBounds.top,
        centered: true,
      };

      setPositions((current) => {
        const centeredSongId = Object.entries(current).find(
          ([, position]) => position.centered,
        )?.[0];
        if (!centeredSongId) {
          return current;
        }

        const currentPosition = current[centeredSongId];
        if (
          currentPosition.x === centerPosition.x &&
          currentPosition.y === centerPosition.y
        ) {
          return current;
        }

        return { ...current, [centeredSongId]: centerPosition };
      });
    }

    window.addEventListener("resize", syncCenteredRecord);
    return () => window.removeEventListener("resize", syncCenteredRecord);
  }, []);

  function moveSong(
    songId: string,
    clientX: number,
    clientY: number,
    offsetX: number,
    offsetY: number,
    size: number,
  ): DropTarget | null {
    const section = sectionRef.current;
    const record = recordRef.current;
    const crate = crateRef.current;

    if (!section || !record || !crate) {
      return null;
    }

    const sectionBounds = section.getBoundingClientRect();
    const x = Math.min(
      Math.max(0, clientX - sectionBounds.left - offsetX),
      Math.max(0, sectionBounds.width - size),
    );
    const y = Math.min(
      Math.max(0, clientY - sectionBounds.top - offsetY),
      Math.max(0, sectionBounds.height - size),
    );

    setPositions((current) => ({ ...current, [songId]: { x, y } }));

    const recordBounds = record.getBoundingClientRect();
    const centerX = sectionBounds.left + x + size / 2;
    const centerY = sectionBounds.top + y + size / 2;
    const recordCenterX = recordBounds.left + recordBounds.width / 2;
    const recordCenterY = recordBounds.top + recordBounds.height / 2;
    const snapRadius = recordBounds.width / 2 + size / 2 + 24;
    const closeEnough =
      Math.hypot(centerX - recordCenterX, centerY - recordCenterY) <=
      snapRadius;
    const snapPosition = closeEnough
      ? {
          x: recordCenterX - sectionBounds.left,
          y: recordCenterY - sectionBounds.top,
          centered: true,
        }
      : null;

    const crateBounds = crate.getBoundingClientRect();
    const insideCrate =
      centerX >= crateBounds.left &&
      centerX <= crateBounds.right &&
      centerY >= crateBounds.top &&
      centerY <= crateBounds.bottom;
    if (snapPosition) {
      return { type: "player", position: snapPosition };
    }

    return insideCrate ? { type: "crate" } : null;
  }

  function handlePointerDown(
    event: PointerEvent<HTMLButtonElement>,
    songId: string,
  ) {
    if (event.button !== 0 || !sectionRef.current) {
      return;
    }

    event.preventDefault();
    const songBounds = event.currentTarget.getBoundingClientRect();
    const sectionBounds = sectionRef.current.getBoundingClientRect();

    setPositions((current) => ({
      ...current,
      [songId]: {
        x: songBounds.left - sectionBounds.left,
        y: songBounds.top - sectionBounds.top,
      },
    }));

    activeDragRef.current = {
      songId,
      pointerId: event.pointerId,
      offsetX: event.clientX - songBounds.left,
      offsetY: event.clientY - songBounds.top,
      size: songBounds.width,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggingSongId(songId);
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    const drag = activeDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const justStartedMoving =
      !drag.moved &&
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 3;
    drag.moved ||= justStartedMoving;

    if (justStartedMoving) {
      setCrateOrder((current) =>
        current.filter((songId) => songId !== drag.songId),
      );
      if (activeSong?.id === drag.songId) {
        setActiveSong(null);
      }
    }

    moveSong(
      drag.songId,
      event.clientX,
      event.clientY,
      drag.offsetX,
      drag.offsetY,
      drag.size,
    );
  }

  function handlePointerUp(event: PointerEvent<HTMLButtonElement>) {
    const drag = activeDragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const dropTarget = moveSong(
      drag.songId,
      event.clientX,
      event.clientY,
      drag.offsetX,
      drag.offsetY,
      drag.size,
    );

    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }

    if (drag.moved && dropTarget?.type === "player") {
      const previousSongId = activeSong?.id;
      setPositions((current) => {
        const next = { ...current, [drag.songId]: dropTarget.position };
        if (previousSongId && previousSongId !== drag.songId) {
          delete next[previousSongId];
        }
        return next;
      });
      setCrateOrder((current) => {
        const remaining = current.filter(
          (songId) => songId !== drag.songId && songId !== previousSongId,
        );
        return previousSongId && previousSongId !== drag.songId
          ? [previousSongId, ...remaining]
          : remaining;
      });
      setActiveSong(songs.find((song) => song.id === drag.songId) ?? null);
    } else if (drag.moved && dropTarget?.type === "crate") {
      setCrateOrder((current) => [
        drag.songId,
        ...current.filter((songId) => songId !== drag.songId),
      ]);
      setPositions((current) => {
        const next = { ...current };
        delete next[drag.songId];
        return next;
      });
    }

    activeDragRef.current = null;
    setDraggingSongId(null);
  }

  function handlePointerCancel(event: PointerEvent<HTMLButtonElement>) {
    if (activeDragRef.current?.pointerId !== event.pointerId) {
      return;
    }

    activeDragRef.current = null;
    setDraggingSongId(null);
  }

  function clearAll() {
    setActiveSong(null);
    setDraggingSongId(null);
    setPositions({});
    setCrateOrder(songs.map((song) => song.id));
    activeDragRef.current = null;
    suppressClickRef.current = false;
  }

  function returnSongToCrate(song: Song) {
    if (suppressClickRef.current) {
      return;
    }

    setCrateOrder((current) => [
      song.id,
      ...current.filter((songId) => songId !== song.id),
    ]);
    setPositions((current) => {
      const next = { ...current };
      delete next[song.id];
      return next;
    });

    if (activeSong?.id === song.id) {
      setActiveSong(null);
    }
  }

  return (
    <section
      ref={sectionRef}
      className={`relative min-h-full w-full ${activeSong ? "pb-80" : ""}`}
    >
      <div className="flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center gap-4 px-4 py-12 max-md:justify-start max-md:pt-[calc(clamp(120px,32vw,200px)+140px)]">
        <Turntable recordRef={recordRef} />
        <p
          id="player-instructions"
          className="text-center text-sm text-[#5D554F]"
        >
          Drag a song onto the record
        </p>
        <button
          type="button"
          onClick={clearAll}
          className="border border-[#5D554F] px-4 py-2 text-sm text-black transition-colors hover:bg-black hover:text-white"
        >
          Clear all
        </button>
        <SongDetails song={activeSong} />
      </div>

      <VinylCrate
        crateRef={crateRef}
        songs={songs}
        crateOrder={crateOrder}
        positions={positions}
        draggingSongId={draggingSongId}
        activeSongId={activeSong?.id ?? null}
        onSongClick={returnSongToCrate}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      />
    </section>
  );
}
