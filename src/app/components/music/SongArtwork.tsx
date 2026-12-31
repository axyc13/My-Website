import Image from "next/image";
import type { Song } from "@/src/app/types/Music";

export default function SongArtwork({ song }: { song: Song }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-full shadow-[inset_0_0_0_3px_#0008,0_5px_12px_#0004]">
      <Image
        src={song.artwork}
        alt=""
        fill
        sizes="(max-width: 640px) 32vw, 200px"
        className="object-cover"
      />
      <div className="absolute left-1/2 top-1/2 h-[3%] w-[3%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#111] ring-1 ring-white/50" />
    </div>
  );
}
