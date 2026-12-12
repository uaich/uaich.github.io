import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import { PROFILE } from "./data/portfolio";
import { Navbar } from "./components/Navbar";
import { HeroScene3D } from "./components/HeroScene3D";
import { EngineeringLab3D, type LabMode } from "./components/EngineeringLab3D";
import { ExperienceSection } from "./components/ExperienceSection";
import { ProjectsSection } from "./components/ProjectsSection";
import { SkillsEducationSection } from "./components/SkillsEducationSection";
import { ContactFooter } from "./components/ContactFooter";

export function App() {
  const [labMode, setLabMode] = useState<LabMode>("rag");

  const jumpToLabWithMode = (mode?: LabMode) => {
    if (mode) setLabMode(mode);
    const el = document.getElementById("lab");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div id="top" className="relative min-h-screen bg-[#070B14] text-[#F1F5F9]">
      {/* Subtle architectural telemetry grid & ambient glows */}
      <div className="bg-telemetry-grid pointer-events-none fixed inset-0 z-0 opacity-90" />
      <div className="pointer-events-none fixed -top-40 left-1/4 z-0 h-96 w-96 rounded-full bg-[#38BDF8]/10 blur-[130px]" />
      <div className="pointer-events-none fixed right-1/5 bottom-1/4 z-0 h-96 w-96 rounded-full bg-[#D4B475]/5 blur-[140px]" />

      <div className="relative z-10">
        <Navbar />

        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <section className="py-8 sm:py-16 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              {/* Left Narrative Column */}
              <div className="lg:col-span-6">
                <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-slate-800 bg-[#0D1526]/80 px-3 py-1.5 font-mono text-[10px] text-slate-300 sm:px-3.5 sm:text-[11px]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D4B475]" />
                  <span className="truncate">{PROFILE.coordinates}</span>
                </div>

                <h1 className="mt-6 text-4xl leading-[1.05] font-bold tracking-tight text-[#F1F5F9] sm:text-5xl lg:text-6xl">
                  Engineering{" "}
                  <span className="bg-gradient-to-r from-[#38BDF8] via-[#7DD3FC] to-[#D4B475] bg-clip-text text-transparent">
                    AI Systems
                  </span>{" "}
                  &amp; 3D Full-Stack Software.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  {PROFILE.bio}
                </p>

                {/* Primary CTAs */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => jumpToLabWithMode()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#38BDF8] px-5 py-3 font-mono text-xs font-semibold text-[#070B14] transition hover:bg-[#7DD3FC]"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Explore 3D Lab</span>
                    <ArrowDownRight className="h-4 w-4" />
                  </button>
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0D1526] px-5 py-3 font-mono text-xs font-medium text-slate-200 transition hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
                  >
                    <span>View Systems</span>
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 px-4 py-3 font-mono text-xs text-slate-300 transition hover:border-slate-600 hover:text-white"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                {/* Verified Impact Strip */}
                <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {PROFILE.heroStats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-slate-800/80 bg-[#0D1526]/70 p-3.5"
                    >
                      <div
                        className={`font-mono text-xl font-bold ${
                          stat.accent === "gold" ? "text-[#D4B475]" : "text-[#38BDF8]"
                        }`}
                      >
                        {stat.value}
                      </div>
                      <div className="mt-1 text-[11px] leading-snug text-slate-400">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 3D Render Column */}
              <div className="lg:col-span-6">
                <HeroScene3D onJumpToLab={() => jumpToLabWithMode()} />
              </div>
            </div>
          </section>

          {/* 01 // Interactive 3D Engineering Lab */}
          <EngineeringLab3D activeMode={labMode} onModeChange={setLabMode} />

          {/* 02 // Experience */}
          <ExperienceSection />

          {/* 03 // Featured Projects */}
          <ProjectsSection onSelectLabMode={(mode) => jumpToLabWithMode(mode)} />

          {/* 04 // Skills & Education */}
          <SkillsEducationSection />

          {/* 05 // Contact & Footer */}
          <ContactFooter />
        </main>
      </div>
    </div>
  );
}

export default App;
