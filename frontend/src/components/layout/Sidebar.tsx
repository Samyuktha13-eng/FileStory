import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  BrainCircuit,
  ChartNoAxesCombined,
  FileSearch,
  LayoutDashboard,
  FlaskConical,
  TrendingUp,
  X,
  type LucideIcon,
} from "lucide-react";
import { NavLink } from "react-router-dom";

interface SidebarProps {
  mobileOpen: boolean;
  onNavigate: () => void;
}

const links: { label: string; to: string; icon: LucideIcon; end?: boolean }[] = [
  { label: "Overview", to: "/app", icon: LayoutDashboard, end: true },
  { label: "Company story", to: "/story", icon: Activity },
  { label: "Financials", to: "/financials", icon: ChartNoAxesCombined },
  { label: "Forecast Performance", to: "/forecast-performance", icon: TrendingUp },
  { label: "What-If Simulator", to: "/what-if", icon: FlaskConical },
  { label: "Filings & data quality", to: "/filings", icon: FileSearch },
  { label: "AI Analyst", to: "/ai-analyst", icon: BrainCircuit },
];

function Navigation({ onNavigate }: { onNavigate: () => void }) {
  return (
    <nav aria-label="Main navigation" className="space-y-1">
      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
        Workspace
      </p>
      {links.map(({ label, to, icon: Icon, end }) => (
        <NavLink
          key={to}
          aria-label={label}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition ${
              isActive
                ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                : "text-[var(--muted)] hover:bg-[var(--surface-raised)] hover:text-[var(--text)]"
            }`
          }
          end={end}
          onClick={onNavigate}
          to={to}
        >
          <Icon className="shrink-0" size={17} strokeWidth={1.9} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function SidebarContent({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="flex h-full flex-col px-4 py-6">
      <Navigation onNavigate={onNavigate} />
      <div className="mt-auto space-y-4 px-1">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] p-4">
          <span className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--positive-soft)] text-[var(--positive)]">
            <span className="h-2 w-2 rounded-full bg-current" />
          </span>
          <p className="text-xs font-semibold text-[var(--text)]">Records connected</p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
            Verified directly from the supplied filing dataset.
          </p>
        </div>
        <p className="px-2 text-[10px] leading-relaxed text-[var(--muted)]">
          Demonstration company · All figures are fictional
        </p>
      </div>
    </div>
  );
}

export default function Sidebar({ mobileOpen, onNavigate }: SidebarProps) {
  const reduceMotion = useReducedMotion();

  return (
    <>
      <aside className="sticky top-[72px] hidden h-[calc(100vh-72px)] w-[248px] shrink-0 border-r border-[var(--line)] bg-[var(--surface)] md:block">
        <SidebarContent onNavigate={onNavigate} />
      </aside>
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.button
              aria-label="Close navigation"
              className="absolute inset-0 cursor-default bg-slate-950/50"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onNavigate}
              type="button"
            />
            <motion.aside
              aria-label="Mobile navigation"
              className="absolute inset-y-0 left-0 w-[min(86vw,320px)] border-r border-[var(--line)] bg-[var(--surface)] shadow-2xl"
              initial={reduceMotion ? false : { x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -24, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.18 }}
            >
              <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
                <span className="text-sm font-semibold text-[var(--text)]">Navigation</span>
                <button
                  aria-label="Close navigation"
                  className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-raised)]"
                  onClick={onNavigate}
                  type="button"
                >
                  <X size={18} />
                </button>
              </div>
              <SidebarContent onNavigate={onNavigate} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
