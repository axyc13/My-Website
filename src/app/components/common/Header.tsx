import Link from "next/link";
import React from "react";

export default function Header() {
  return (
    <footer className="relative z-10 w-screen h-auto flex flex-row justify-end items-center py-8 px-8 lg:px-16">
      <nav className="flex flex-row gap-8">
        <Link href="/" className="text-black hover:underline">
          Home
        </Link>
        <Link href="/tech" className="text-black hover:underline">
          Tech
        </Link>
        <Link href="/music" className="text-black hover:underline">
          Music
        </Link>
      </nav>
    </footer>
  );
}
