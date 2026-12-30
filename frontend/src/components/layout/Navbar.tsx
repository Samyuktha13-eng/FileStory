import { Link, useLocation } from "react-router-dom";
import { Building2, Menu, Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";

interface NavbarProps {
  onMenuClick: () => void;
}

const titles: Record<string, string> = {
  "/app": "Overview",
  "/story": "Company story",
  "/financials": "Financials",
  "/forecast-performance": "Forecast Performance",
  "/what-if": "What-If Simulator",
  "/filings": "Filings & data quality",
  "/ai-analyst": "AI Analyst",
};

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const title = titles[location.pathname] ?? "Company intelligence";

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur">
      <div className="flex h-[72px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            aria-label="Open navigation"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--text)] transition hover:bg-[var(--surface-raised)] md:hidden"
            onClick={onMenuClick}
            type="button"
          >
            <Menu size={19} />
          </button>
          <Link aria-label="FileStory home" className="flex items-center gap-3" to="/">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#536cf2] to-[#8361e8] text-white shadow-lg shadow-indigo-500/20">
              <Building2 size={20} strokeWidth={2.1} />
            </span>
            <span className="leading-tight">
              <span className="block text-[17px] font-bold tracking-[-0.04em] text-[var(--text)]">
                FileStory
              </span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)] sm:block">
                Company intelligence
              </span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden border-l border-[var(--line)] pl-5 text-sm font-medium text-[var(--muted)] sm:block">
            {title}
          </div>
          <button
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] transition hover:-translate-y-0.5 hover:bg-[var(--surface-raised)]"
            onClick={toggleTheme}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            type="button"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <span className="hidden h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-strong)] sm:flex">
            FS
          </span>
        </div>
      </div>
    </header>
  );
}
