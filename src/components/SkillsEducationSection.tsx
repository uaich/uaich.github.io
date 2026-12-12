import { GraduationCap, Globe, Wrench } from "lucide-react";
import { PROFILE, SKILL_GROUPS } from "../data/portfolio";

export function SkillsEducationSection() {
  return (
    <section id="skills" className="scroll-mt-24 border-t border-slate-800/70 py-20">
      <div className="mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8]">
          04 // Technical Stack &amp; Credentials
        </p>
        <h2 className="mt-2 text-3xl font-bold text-[#F1F5F9] sm:text-4xl">
          Capabilities &amp; Academic Foundation
        </h2>
      </div>

      {/* 2x2 Stack Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {SKILL_GROUPS.map((group) => (
          <div key={group.code} className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h3 className="text-lg font-bold text-[#F1F5F9]">{group.category}</h3>
              <span className="font-mono text-[11px] text-[#D4B475]">{group.code}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-slate-800 bg-[#070B14]/85 px-3 py-1.5 font-mono text-xs text-slate-200 transition hover:border-[#38BDF8]/50 hover:text-[#38BDF8]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Education + Languages + Connected Apps */}
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#D4B475]">
            <GraduationCap className="h-4 w-4" />
            <span>Education</span>
          </div>
          <h3 className="mt-3 text-xl font-bold text-[#F1F5F9]">{PROFILE.university}</h3>
          <p className="mt-1 text-sm text-[#38BDF8]">{PROFILE.degree}</p>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {PROFILE.gradWindow} · {PROFILE.campus}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-slate-300">
            Core foundations in Programming Languages, x86 Assembly, Principal Component Analysis, PostgreSQL, and Software Engineering.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#38BDF8]">
            <Globe className="h-4 w-4" />
            <span>Spoken Languages</span>
          </div>
          <div className="mt-4 space-y-3">
            {PROFILE.languages.map((lang) => (
              <div
                key={lang.name}
                className="flex items-center justify-between border-b border-slate-800/70 pb-2 last:border-none last:pb-0"
              >
                <span className="text-sm font-semibold text-[#F1F5F9]">{lang.name}</span>
                <span className="font-mono text-[11px] text-slate-400">{lang.level}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#38BDF8]">
            <Wrench className="h-4 w-4" />
            <span>AI Developer Workflow</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-300">
            Tools integrated into daily research, rapid prototyping, and engineering delivery:
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {PROFILE.connectedTools.map((tool) => (
              <span
                key={tool}
                className="rounded-lg border border-slate-700/80 bg-[#070B14]/85 px-3 py-1.5 font-mono text-xs text-slate-200"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
