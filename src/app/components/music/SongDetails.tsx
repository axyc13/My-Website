import SongArtwork from "./SongArtwork";
import type { Song } from "@/src/app/types/Music";

export default function SongDetails({ song }: { song: Song | null }) {
  return (
    <div aria-live="polite" className="relative h-28 w-[min(90vw,28rem)]">
      {song && (
        <>
          <div className="flex h-full w-full items-center gap-5 border-[#d4d8da] px-4 text-black">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full">
              <SongArtwork song={song} />
            </div>
            <h2 className="m-0 min-w-0 text-xl text-black">{song.title}</h2>
          </div>
          <div
            key={song.id}
            aria-label={`Listen to ${song.title}`}
            className="absolute inset-x-0 top-full -mt-4 z-20 flex flex-wrap gap-2 border-[#d4d8da] bg-white px-4 pb-4 pt-3 text-black motion-safe:animate-music-links-expand"
          >
            {song.links.map((link) => (
              <a
                key={link.service}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="border border-[#aab0b5] px-3 py-1.5 text-sm transition-colors hover:bg-[#d7dadd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5D554F]"
              >
                {link.service}
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
