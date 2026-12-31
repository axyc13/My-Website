import type { StaticImageData } from "next/image";

export type Song = {
  id: string;
  title: string;
  artwork: StaticImageData;
  links: { service: string; url: string }[];
};

export type Position = {
  x: number;
  y: number;
  centered?: boolean;
};

export type DropTarget =
  | { type: "player"; position: Position }
  | { type: "crate" };
