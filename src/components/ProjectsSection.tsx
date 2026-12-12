import { useEffect, useState } from "react";
import { ArrowUpRight, Box, Cpu, X, Layers } from "lucide-react";
import { PROJECTS, type ProjectItem } from "../data/portfolio";
import type { LabMode } from "./EngineeringLab3D";

interface ProjectsSectionProps {
  onSelectLabMode: (mode: LabMode) => void;
}

export function ProjectsSection({ onSelectLabMode }: ProjectsSectionProps) {
  const [inspecting, setInspecting] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!inspecting) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspecting(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspecting]);

  return (
    <section id="projects" className="scroll-mt-24 border-t border-slate-800/70 py-20">
      <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8]">
            03 // Featured Systems &amp; Builds
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#F1F5F9] sm:text-4xl">
            From RAG Pipelines to 3D Platforms
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-400">
          Inspect architectural decisions or launch linked 3D simulations directly inside the Engineering Lab.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {PROJECTS.map((project, idx) => {
          const spanClass = idx < 2 ? "lg:col-span-3" : "lg:col-span-2";
          return (
            <article
              key={project.id}
              className={`glass-panel flex flex-col justify-between rounded-2xl p-6 transition hover:-translate-y-0.5 ${spanClass}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#D4B475]">
                    {project.status}
                  </span>
                  <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-slate-400">
                    {project.period}
                  </span>
                </div>

                <h3 className="mt-2.5 text-xl font-bold text-[#F1F5F9] sm:text-2xl">
                  {project.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-[#38BDF8]">{project.subtitle}</p>

                <p className="mt-3.5 text-sm leading-relaxed text-slate-300">
                  {project.summary}
                </p>

                {/* Metric Pills */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.metrics.map((m) => (
                    <span
                      key={m}
                      className="rounded-md border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-2 py-0.5 font-mono text-[11px] text-[#bae6fd]"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-slate-800/80 pt-4">
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-slate-800 bg-[#070B14]/80 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInspecting(project)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#070B14] px-3 py-1.5 font-mono text-xs text-slate-200 transition hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Architecture</span>
                  </button>

                  {project.featuredLabMode && (
                    <button
                      type="button"
                      onClick={() => onSelectLabMode(project.featuredLabMode!)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4B475]/40 bg-[#D4B475]/10 px-3 py-1.5 font-mono text-xs text-[#D4B475] transition hover:bg-[#D4B475]/20"
                    >
                      <Box className="h-3.5 w-3.5" />
                      <span>Load 3D Render</span>
                    </button>
                  )}

                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto inline-flex items-center gap-1 font-mono text-xs text-[#38BDF8] hover:underline"
                    >
                      <span>Repo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Architecture Inspection Modal */}
      {inspecting && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060C]/80 p-4 backdrop-blur-sm"
          onClick={() => setInspecting(null)}
        >
          <div
            className="glass-panel max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#D4B475]">
                  SYSTEM ARCHITECTURE // {inspecting.period}
                </p>
                <h3 id="modal-project-title" className="mt-1 text-2xl font-bold text-[#F1F5F9]">
                  {inspecting.title}
                </h3>
                <p className="text-sm text-[#38BDF8]">{inspecting.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setInspecting(null)}
                aria-label="Close architecture details"
                className="rounded-lg border border-slate-700 bg-[#070B14] p-2 text-slate-300 hover:border-[#38BDF8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">{inspecting.summary}</p>

            <div className="mt-6">
              <h4 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-400">
                <Cpu className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>Implementation Highlights</span>
              </h4>
              <ul className="mt-3 space-y-2.5">
                {inspecting.architectureHighlights.map((hl) => (
                  <li
                    key={hl}
                    className="rounded-lg border border-slate-800/80 bg-[#070B14]/70 px-3.5 py-2.5 text-sm leading-relaxed text-slate-200"
                  >
                    {hl}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <div className="flex flex-wrap gap-1.5">
                {inspecting.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded border border-slate-700 bg-[#070B14] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
              {inspecting.repoUrl && (
                <a
                  href={inspecting.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8]/50 bg-[#38BDF8]/15 px-3.5 py-2 font-mono text-xs text-[#38BDF8] hover:bg-[#38BDF8]/25"
                >
                  <span>View on GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
