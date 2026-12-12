import { useState } from "react";
import { Briefcase, MapPin, Calendar, CheckCircle2 } from "lucide-react";
import { EXPERIENCES } from "../data/portfolio";

export function ExperienceSection() {
  const [selectedId, setSelectedId] = useState(EXPERIENCES[0].id);
  const active = EXPERIENCES.find((e) => e.id === selectedId) ?? EXPERIENCES[0];

  return (
    <section id="experience" className="scroll-mt-24 border-t border-slate-800/70 py-20">
      <div className="mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8]">
          02 // Experience &amp; Research
        </p>
        <h2 className="mt-2 text-3xl font-bold text-[#F1F5F9] sm:text-4xl">
          Applied ML &amp; Production Software
        </h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Role Selector Rail */}
        <div role="tablist" aria-label="Work experience roles" className="flex flex-col gap-3 lg:col-span-5">
          {EXPERIENCES.map((exp, idx) => {
            const isSelected = exp.id === active.id;
            return (
              <button
                key={exp.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setSelectedId(exp.id)}
                className={`group rounded-2xl border p-5 text-left transition ${
                  isSelected
                    ? "border-[#38BDF8]/70 bg-[#0D1526] shadow-[0_0_28px_rgba(56,189,248,0.1)]"
                    : "border-slate-800/80 bg-[#0D1526]/45 hover:border-slate-700 hover:bg-[#0D1526]/80"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#D4B475]">
                    0{idx + 1} // {exp.employmentType}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{exp.period}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-[#F1F5F9] group-hover:text-[#38BDF8]">
                  {exp.role}
                </h3>
                <p className="text-sm text-slate-300">{exp.organization}</p>
                <div className="mt-3 inline-flex rounded-md border border-slate-700/70 bg-[#070B14]/70 px-2.5 py-1 font-mono text-[11px] text-[#38BDF8]">
                  {exp.highlightMetric}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Active Role Detail Card */}
        <div role="tabpanel" className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-5">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-[#38BDF8]">
                <Briefcase className="h-3.5 w-3.5" />
                <span>{active.organization}</span>
              </div>
              <h3 className="mt-1.5 text-2xl font-bold text-[#F1F5F9] sm:text-3xl">
                {active.role}
              </h3>
            </div>
            <span className="rounded-full border border-[#D4B475]/40 bg-[#D4B475]/10 px-3 py-1 font-mono text-xs text-[#D4B475]">
              {active.duration}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-4 font-mono text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              {active.period}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-500" />
              {active.location} · {active.workMode}
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-300 sm:text-base">
            {active.summary}
          </p>

          <ul className="mt-6 space-y-3.5">
            {active.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-3 text-sm leading-relaxed text-slate-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 border-t border-slate-800/80 pt-5">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Verified LinkedIn Competencies
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {active.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-slate-700/80 bg-[#070B14]/80 px-2.5 py-1 font-mono text-xs text-slate-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
