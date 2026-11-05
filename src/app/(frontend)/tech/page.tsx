import React from "react";
import Hero from "@/src/app/components/tech/Hero";
import Header from "@/src/app/components/common/Header";
import NowPlaying from "@/src/app/components/common/NowPlaying";

import "../globals.css";

export default function Tech() {
  return (
    <div>
      <Header />
      <Hero />
      <NowPlaying />
    </div>
  );
}
