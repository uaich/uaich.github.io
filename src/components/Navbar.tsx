import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { PROFILE } from "../data/portfolio";

const NAV_LINKS = [
  { href: "#lab", label: "3D Lab" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Stack" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B14]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Monogram + Telemetry Tag */}
        <a
          href="#top"
          className="group flex items-center gap-3 text-sm font-semibold tracking-tight text-[#F1F5F9]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#38BDF8]/40 bg-[#0D1526] font-mono text-xs font-bold text-[#38BDF8] transition group-hover:border-[#38BDF8]">
            UA
          </span>
          <div className="flex flex-col leading-none">
            <span>{PROFILE.name}</span>
            <span className="mt-0.5 font-mono text-[10px] font-normal text-slate-400">
              DENVER · PURDUE CS &apos;27
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-xs uppercase tracking-wider text-slate-300 transition hover:text-[#38BDF8]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 rounded-lg border border-slate-700/80 bg-[#0D1526] px-3 py-1.5 font-mono text-xs text-slate-200 transition hover:border-[#38BDF8]/60 hover:text-[#38BDF8] sm:inline-flex"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-3 py-1.5 font-mono text-xs text-[#38BDF8] transition hover:bg-[#38BDF8]/20 sm:inline-flex"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#0D1526] text-slate-200 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-800/80 bg-[#070B14] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-slate-800/80 bg-[#0D1526]/70 px-3.5 py-2.5 font-mono text-xs uppercase tracking-wider text-slate-200"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-1 grid grid-cols-2 gap-2">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-[#0D1526] py-2 font-mono text-xs text-slate-200"
              >
                LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1 rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/10 py-2 font-mono text-xs text-[#38BDF8]"
              >
                GitHub <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
