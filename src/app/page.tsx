import { modelVersions } from "@/lib/models.gen";
import Hero from "@/components/sections/Hero";
import Approach from "@/components/sections/Approach";
import CadSim from "@/components/sections/CadSim";
import Marquee from "@/components/sections/Marquee";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Stack from "@/components/sections/Stack";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      {/* Start downloading the hero model with the HTML, not after the 3D canvas mounts (desktop only:
          phones get 2D). Matches three's FileLoader request (CORS mode) so the browser reuses it. */}
      <link
        rel="preload"
        href={`/models/stack.glb?v=${modelVersions.stack}`}
        as="fetch"
        crossOrigin="anonymous"
        media="(min-width: 768px)"
      />
      <Hero />
      <Approach />
      <CadSim />
      <Marquee />
      <About />
      <Experience />
      <Stack />
      <Projects />
      <Contact />
    </>
  );
}
