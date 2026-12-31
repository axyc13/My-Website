import type { CSSProperties, Ref } from "react";
import type { PointerEvent } from "react";
import SongArtwork from "./SongArtwork";
import type { Position, Song } from "@/src/app/types/Music";

type VinylCrateProps = {
  crateRef: Ref<HTMLDivElement>;
  songs: Song[];
  crateOrder: string[];
  positions: Record<string, Position>;
  draggingSongId: string | null;
  activeSongId: string | null;
  onSongClick: (song: Song) => void;
  onPointerDown: (
    event: PointerEvent<HTMLButtonElement>,
    songId: string,
  ) => void;
  onPointerMove: (event: PointerEvent<HTMLButtonElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLButtonElement>) => void;
  onPointerCancel: (event: PointerEvent<HTMLButtonElement>) => void;
};

export default function VinylCrate({
  crateRef,
  songs,
  crateOrder,
  positions,
  draggingSongId,
  activeSongId,
  onSongClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: VinylCrateProps) {
  return (
    <>
      <div
        ref={crateRef}
        role="region"
        aria-label="Vinyl crate"
        className="music-vinyl-crate pointer-events-none absolute z-0 border-2 border-[#7b8589] bg-[#c8ced0] p-2 shadow-lg"
        style={{
          width: "calc(clamp(120px, 32vw, 200px) + 100px)",
          height: "calc(clamp(120px, 32vw, 200px) + 100px)",
        }}
      >
        <div className="absolute inset-x-0 top-0 flex h-6 items-center border-b border-[#7b8589] bg-[#aeb7ba] px-2 text-[10px] font-medium tracking-[0.16em] text-[#30383b]">
          MY SONGS
        </div>
        <div className="absolute inset-x-0 bottom-0 h-3 border-t border-[#7b8589] bg-[#aeb7ba]" />
      </div>

      <ul className="pointer-events-none absolute inset-0 z-10 m-0 list-none p-0">
        {songs.map((song, index) => {
          const stackIndex = crateOrder.indexOf(song.id);
          const isDragging = draggingSongId === song.id;
          const isStacked = stackIndex >= 0 && !isDragging;
          const style: CSSProperties & { "--stack-offset"?: string } = isStacked
            ? {
                "--stack-offset": `${stackIndex * 12}px`,
                zIndex: stackIndex + 1,
              }
            : {
                left: positions[song.id]?.x ?? 32,
                top: positions[song.id]?.y ?? 0,
                zIndex: isDragging ? 50 : index + 1,
                transform: positions[song.id]?.centered
                  ? "translate(-50%, -50%)"
                  : undefined,
              };

          return (
            <li
              key={song.id}
              className={`pointer-events-auto absolute ${
                isStacked ? "music-vinyl-stack-item" : ""
              } ${isDragging ? "" : "transition-[left,top,transform] duration-200"}`}
              style={style}
            >
              <button
                type="button"
                aria-label={`Drag or select ${song.title}`}
                onClick={() => onSongClick(song)}
                onPointerDown={(event) => onPointerDown(event, song.id)}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerCancel}
                className="block h-[clamp(120px,32vw,200px)] w-[clamp(120px,32vw,200px)] touch-none cursor-grab select-none overflow-hidden rounded-full border-0 bg-transparent p-0 shadow-md active:cursor-grabbing"
              >
                <div
                  className={`h-full w-full ${
                    activeSongId === song.id
                      ? "animate-vinyl-spin motion-reduce:animate-none"
                      : ""
                  }`}
                >
                  <SongArtwork song={song} />
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
