import type { Ref } from "react";

export default function Turntable({
  recordRef,
}: {
  recordRef: Ref<HTMLDivElement>;
}) {
  return (
    <div
      role="region"
      aria-label="Vinyl player drop target"
      aria-describedby="player-instructions"
      className="relative flex aspect-[1.35/1] w-[min(90vw,460px)] items-center justify-center border border-[#aab0b5] bg-[#d7dadd] p-5 shadow-xl"
    >
      <div
        ref={recordRef}
        className="relative aspect-square w-[clamp(150px,48vw,280px)] rounded-full border border-white/10"
        style={{
          background:
            "repeating-radial-gradient(circle, #111 0 2px, #1d1d1d 3px 4px)",
          boxShadow:
            "inset 0 0 0 8px #111, inset 0 0 0 9px #303030, 0 8px 18px #0005",
        }}
      >
        <div className="absolute left-1/2 top-1/2 h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#aab0b5] shadow-inner">
          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#333]" />
        </div>
      </div>

      <svg
        className="pointer-events-none absolute right-[8%] top-[8%] h-[30%] w-[24%] text-[#42484c]"
        viewBox="0 0 120 140"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M92 12v78c0 18-12 30-28 30H35"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="92" cy="12" r="8" fill="currentColor" />
        <circle cx="35" cy="120" r="6" fill="currentColor" />
      </svg>
    </div>
  );
}
