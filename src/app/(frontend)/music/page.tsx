import Header from "@/src/app/components/common/Header";
import MusicCrate from "@/src/app/components/music/MusicCrate";

import "../globals.css";
import Footer from "../../components/common/Footer";

export default function Music() {
  return (
    <div className="min-h-screen">
      <Header />
      <MusicCrate />
      <Footer />
    </div>
  );
}
