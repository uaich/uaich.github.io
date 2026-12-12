import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, Terminal } from "lucide-react";
import { PROFILE } from "../data/portfolio";

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <footer id="contact" className="scroll-mt-24 border-t border-slate-800/70 py-20">
      <div className="glass-panel relative overflow-hidden rounded-3xl p-8 sm:p-12">
        <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8]">
              <Terminal className="h-3.5 w-3.5" />
              <span>05 // Open Channel</span>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-[#F1F5F9] sm:text-4xl">
              Let&apos;s build something ambitious.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Always excited to connect on machine learning research, LLM &amp; RAG infrastructure, and full-stack software engineering internships or collaborations.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-700/80 bg-[#070B14]/90 px-4 py-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="flex items-center gap-2.5 truncate font-mono text-xs text-slate-200 hover:text-[#38BDF8] sm:text-sm"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span className="truncate">{PROFILE.email}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0D1526] px-2.5 py-1.5 font-mono text-[11px] text-slate-200 transition hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-4 py-3 font-mono text-xs font-medium text-[#38BDF8] transition hover:bg-[#38BDF8]/20"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-[#0D1526] px-4 py-3 font-mono text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:text-white"
              >
                <span>GitHub (@uaich)</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center justify-between gap-2 font-mono text-[11px] text-slate-500 sm:flex-row">
        <span>URJIT AICH · DENVER, CO → WEST LAFAYETTE, IN</span>
        <span>BUILT WITH REACT, TYPESCRIPT, TAILWIND &amp; THREE.JS</span>
      </div>
    </footer>
  );
}
