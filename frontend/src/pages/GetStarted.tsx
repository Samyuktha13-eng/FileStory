import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Building2,
  ChartNoAxesCombined,
  FileClock,
  FileSearch,
  FlaskConical,
  LayoutDashboard,
  Moon,
  ShieldCheck,
  Sun,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "../components/layout/Footer";
import { useTheme } from "../hooks/useTheme";

interface Feature {
  number: string;
  title: string;
  summary: string;
  why: string;
  how: string[];
  icon: LucideIcon;
  route: string;
  action: string;
  label: string;
  note?: string;
}

const features: Feature[] = [
  {
    number: "01",
    title: "Company Overview",
    summary:
      "A consolidated snapshot of the company represented by the available filing records, including company information, key indicators, revenue, profit, and notable observations.",
    why:
      "Get oriented quickly: see what the available records say before exploring individual filings or financial periods.",
    how: [
      "Retrieves company information and processed filing data through the backend API.",
      "Presents normalized financial metrics, charts, filing counts, and recent observations together.",
    ],
    icon: LayoutDashboard,
    route: "/app",
    action: "Open Overview",
    label: "Company snapshot",
  },
  {
    number: "02",
    title: "Company Story",
    summary:
      "A chronological view of the company journey, bringing incorporation, director changes, share allotments, financial filings, and loan-related events into one timeline.",
    why:
      "Understand how reported corporate events unfold over time, instead of reading disconnected records one by one.",
    how: [
      "Processes filings and extracts their event dates, descriptions, and types.",
      "Orders events chronologically and keeps filing references available for traceability.",
    ],
    icon: Activity,
    route: "/story",
    action: "Explore the story",
    label: "Chronological events",
  },
  {
    number: "03",
    title: "Financial Analysis",
    summary:
      "Interactive annual revenue and profit trends make growth, decline, and profitability changes easier to inspect across reported financial years.",
    why:
      "Compare periods and spot material movements while keeping missing financial information visible as missing.",
    how: [
      "Normalizes filing amounts declared in rupees, lakhs, or crores into a consistent INR-lakh unit.",
      "Charts and tables use actual filing values; missing amounts or years are not treated as zero.",
    ],
    icon: ChartNoAxesCombined,
    route: "/financials",
    action: "View financials",
    label: "Actual filing values",
  },
  {
    number: "04",
    title: "Filings & Data Quality",
    summary:
      "Explore the underlying filing records alongside duplicate, revised, missing-period, and chronology findings.",
    why:
      "See where records need context and understand the limits of the data before drawing conclusions.",
    how: [
      "Retains original filing records while marking duplicates and linking revised records to superseded filings.",
      "Detects missing financial years and date inconsistencies, with filing IDs available for review.",
    ],
    icon: FileSearch,
    route: "/filings",
    action: "Inspect filings",
    label: "Traceable evidence",
    note:
      "A detected anomaly is a data-quality observation to review; it is not, by itself, proof of fraud or misconduct.",
  },
  {
    number: "05",
    title: "What-If Simulator",
    summary:
      "Explore hypothetical business scenarios for 1, 3, or 5 years and compare conservative, moderate, and optimistic outcomes.",
    why:
      "Understand how a chosen set of business assumptions changes modelled revenue and profit, without confusing projections with reported actuals.",
    how: [
      "Choose an industry profile and edit annual revenue growth, production capacity, raw-material costs, operating expenses, selling price, investment, and workforce assumptions.",
      "A deterministic simulation engine calculates and compares the outcomes; it does not use AI to calculate financial results.",
    ],
    icon: FlaskConical,
    route: "/what-if",
    action: "Run a scenario",
    label: "User-defined assumptions",
    note:
      "Projections are hypothetical and depend on the inputs. Investment is not automatically counted as revenue or profit. Expense assumptions may use a revenue/profit residual because detailed expense breakdowns are not available in every filing. Actuals and projections are shown separately.",
  },
  {
    number: "06",
    title: "Forecast Performance",
    summary:
      "Compare saved forecast values with actual financial values later reported in filings, matched by financial year.",
    why:
      "Review forecast differences without rewriting the original forecast when newer actual filing data becomes available.",
    how: [
      "Keeps forecast snapshots with their creation date, model label, and original values, then joins them to current normalized actuals.",
      "Shows actual-minus-predicted differences and percentage errors when the actual value is non-zero; chronological backtests do not train on future years.",
    ],
    icon: TrendingUp,
    route: "/forecast-performance",
    action: "Review forecast performance",
    label: "Actual vs predicted",
    note:
      "This is not a trained ML model. The current transparent baseline carries forward the last observation; the small historical dataset is not enough to claim reliable forecast accuracy.",
  },
  {
    number: "07",
    title: "AI Analyst",
    summary:
      "Ask questions about company filings, financial trends, data-quality findings, or a completed What-If simulation.",
    why:
      "Get a plain-language explanation with filing evidence, while separating reported facts from interpretation and recommendations.",
    how: [
      "Retrieves relevant structured company data and filing IDs, then sends bounded evidence context to the backend Groq integration.",
      "Deterministic Python services own calculations; the model explains supplied evidence and must not invent causes or unsupported facts.",
    ],
    icon: BrainCircuit,
    route: "/ai-analyst",
    action: "Ask the AI Analyst",
    label: "Evidence-grounded",
    note:
      "Answers depend on the available records and can be uncertain. They are explanatory, not professional financial advice.",
  },
];

const workflow = [
  {
    number: "01",
    title: "Start with filings",
    description: "Original structured records remain the source material.",
  },
  {
    number: "02",
    title: "Normalize carefully",
    description: "Dates, amounts, duplicates, and revisions are processed consistently.",
  },
  {
    number: "03",
    title: "Analyze transparently",
    description: "Deterministic rules produce financial metrics and data-quality findings.",
  },
  {
    number: "04",
    title: "Explore with context",
    description: "Charts, scenarios, forecasts, and AI explanations remain clearly labeled.",
  },
];

function DashboardPreview() {
  return (
    <div
      aria-label="Illustrative FileStory workspace preview with no financial figures"
      className="relative mx-auto w-full max-w-[590px]"
    >
      <div className="absolute -inset-4 rounded-[2rem] bg-[var(--accent-soft)]/60 blur-2xl" />
      <div className="relative overflow-hidden rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] p-3 shadow-2xl shadow-slate-950/10 sm:p-5">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)]">
              <Building2 size={16} />
            </span>
            <div>
              <p className="text-xs font-bold text-[var(--text)]">Company workspace</p>
              <p className="mt-0.5 text-[10px] text-[var(--muted)]">A filing-backed view</p>
            </div>
          </div>
          <span className="rounded-full border border-[var(--line)] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
            Preview only
          </span>
        </div>

        <div className="grid gap-3 py-4 sm:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] p-4">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              COMPANY SNAPSHOT
            </p>
            <h2 className="mt-2 text-base font-bold leading-snug tracking-[-0.03em] text-[var(--text)] sm:text-lg">
              Evidence first.
              <br />
              Context always.
            </h2>
            <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-[var(--muted)]">
              A clear view of reported information, review findings, and user-defined scenarios.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["Actual filings", "Assumptions", "Projections"].map((item) => (
                <span
                  className="rounded-full bg-[var(--surface)] px-2.5 py-1 text-[9px] font-medium text-[var(--muted)]"
                  key={item}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {[
              { icon: FileClock, title: "Source record", detail: "Original filing retained" },
              { icon: ChartNoAxesCombined, title: "Normalized data", detail: "Comparable periods" },
              { icon: ShieldCheck, title: "Evidence trail", detail: "References preserved" },
            ].map(({ icon: Icon, title, detail }, index) => (
              <div
                className="flex min-h-[68px] items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3"
                key={title}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    index === 1
                      ? "bg-[var(--positive-soft)] text-[var(--positive)]"
                      : "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  }`}
                >
                  <Icon size={15} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold text-[var(--text)]">{title}</span>
                  <span className="mt-0.5 block text-[9px] text-[var(--muted)]">{detail}</span>
                </span>
                <ArrowUpRight className="ml-auto shrink-0 text-[var(--muted)]" size={13} />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--positive-soft)] text-[var(--positive)]">
              <ShieldCheck size={14} />
            </span>
            <div>
              <p className="text-[10px] font-semibold text-[var(--text)]">Actuals stay distinct</p>
              <p className="text-[9px] text-[var(--muted)]">Assumptions and projections are labeled</p>
            </div>
          </div>
          <span className="text-[9px] text-[var(--muted)]">Illustrative interface · no sample figures</span>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  const Icon = feature.icon;
  return (
    <article className="panel flex h-full flex-col p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-strong)]">
          <Icon size={20} strokeWidth={1.8} />
        </span>
        <span className="rounded-full border border-[var(--line)] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
          {feature.label}
        </span>
      </div>
      <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--accent)]">
        FEATURE {feature.number}
      </p>
      <h3 className="mt-1 text-xl font-bold tracking-[-0.04em] text-[var(--text)]">
        {feature.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{feature.summary}</p>

      <div className="mt-5 border-t border-[var(--line)] pt-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text)]">
          Why it helps
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{feature.why}</p>
      </div>
      <div className="mt-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text)]">
          How it works
        </p>
        <ul className="mt-2 space-y-2">
          {feature.how.map((step) => (
            <li className="flex gap-2 text-xs leading-relaxed text-[var(--muted)]" key={step}>
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </div>
      {feature.note && (
        <p className="mt-4 rounded-xl bg-[var(--surface-raised)] px-3 py-2.5 text-[11px] leading-relaxed text-[var(--muted)]">
          <span className="font-semibold text-[var(--text)]">Important:</span> {feature.note}
        </p>
      )}
      <Link
        className="mt-auto inline-flex w-fit items-center gap-2 pt-5 text-xs font-semibold text-[var(--accent-strong)] transition hover:gap-3"
        to={feature.route}
      >
        {feature.action} <ArrowRight size={14} />
      </Link>
    </article>
  );
}

export default function GetStarted() {
  const { theme, toggleTheme } = useTheme();
  const reduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen overflow-hidden bg-[var(--page)] text-[var(--text)]">
      <a
        className="sr-only rounded-lg bg-[var(--surface)] p-3 text-[var(--text)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
        href="#main-content"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link aria-label="FileStory home" className="flex items-center gap-2.5" to="/">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#536cf2] to-[#8361e8] text-white shadow-md shadow-indigo-500/20">
              <Building2 size={19} strokeWidth={2.1} />
            </span>
            <span className="leading-tight">
              <span className="block text-[16px] font-bold tracking-[-0.04em] text-[var(--text)]">
                FileStory
              </span>
              <span className="hidden text-[9px] font-semibold uppercase tracking-[0.15em] text-[var(--muted)] sm:block">
                Company intelligence
              </span>
            </span>
          </Link>

          <nav aria-label="Landing page navigation" className="hidden items-center gap-7 md:flex">
            <a className="text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--text)]" href="#features">
              Features
            </a>
            <a className="text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--text)]" href="#how-it-works">
              How it works
            </a>
            <a className="text-xs font-semibold text-[var(--muted)] transition hover:text-[var(--text)]" href="#principles">
              Our approach
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] transition hover:bg-[var(--surface-raised)]"
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              type="button"
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <Link
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-3.5 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/15 transition hover:-translate-y-0.5 hover:brightness-110 sm:px-4"
              to="/app"
            >
              <span className="hidden sm:inline">Get Started</span>
              <span className="sm:hidden">Start</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content">
        <section className="relative px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="pointer-events-none absolute -right-28 top-6 h-80 w-80 rounded-full border border-[var(--line)] opacity-50" />
          <div className="pointer-events-none absolute -right-16 top-16 h-56 w-56 rounded-full border border-[var(--line)] opacity-40" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10">
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.11em] text-[var(--accent-strong)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--positive)]" />
                Filing-backed company intelligence
              </div>
              <h1 className="mt-6 max-w-2xl text-[clamp(2.5rem,6vw,4.6rem)] font-bold leading-[1.02] tracking-[-0.065em] text-[var(--text)]">
                Understand the Story Behind Every Filing.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                FileStory transforms structured corporate filings into meaningful financial
                insights, company timelines, data-quality findings, scenario simulations,
                forecast comparisons, and evidence-grounded AI explanations.
              </p>
              <p className="mt-4 text-sm font-medium text-[var(--text)]">
                Turn corporate filings into meaningful company stories.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:brightness-110"
                  to="/app"
                >
                  Get Started <ArrowRight size={16} />
                </Link>
                <a
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-raised)]"
                  href="#features"
                >
                  Explore Features <ArrowRight size={15} />
                </a>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="text-[var(--positive)]" size={14} />
                  Evidence remains traceable
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ChartNoAxesCombined className="text-[var(--accent)]" size={14} />
                  Actuals stay separate from projections
                </span>
              </div>
            </motion.div>
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              transition={{ duration: reduceMotion ? 0 : 0.55, delay: 0.08, ease: "easeOut" }}
            >
              <DashboardPreview />
            </motion.div>
          </div>
        </section>

        <section className="border-y border-[var(--line)] bg-[var(--surface)] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                What is FileStory?
              </p>
              <h2 className="mt-3 max-w-lg text-3xl font-bold leading-tight tracking-[-0.05em] text-[var(--text)] sm:text-4xl">
                A clearer way to read the record.
              </h2>
            </div>
            <div className="max-w-3xl">
              <p className="text-sm leading-7 text-[var(--muted)] sm:text-base">
                FileStory is a corporate financial intelligence and company storytelling
                application. It processes structured company filing records and presents them
                as an understandable, interactive view of financial history, corporate events,
                data quality, forecasts, and scenarios.
              </p>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)] sm:text-base">
                Explore a company’s financial journey, revenue and profitability, important
                events, and filing history. Review missing, duplicate, revised, or inconsistent
                information; test hypothetical assumptions; compare saved forecasts with later
                actuals; or ask the AI Analyst about the available evidence.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {["Actual filing information", "User assumptions", "Hypothetical projections", "Filing evidence"].map((item) => (
                  <span
                    className="rounded-lg border border-[var(--line)] bg-[var(--surface-raised)] px-3 py-2 text-[10px] font-semibold text-[var(--muted)]"
                    key={item}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8" id="features">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                  One workspace, connected tools
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-[-0.05em] text-[var(--text)] sm:text-4xl">
                  Explore every part of the story.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
                Each feature builds on processed filing data and makes clear what is reported,
                what is inferred, and what is only a scenario.
              </p>
            </div>
            <div className="grid items-stretch gap-4 lg:grid-cols-2">
              {features.map((feature) => (
                <FeatureCard feature={feature} key={feature.number} />
              ))}
            </div>
          </div>
        </section>

        <section
          className="border-y border-[var(--line)] bg-[var(--surface)] px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
          id="how-it-works"
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                How it works
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.05em] text-[var(--text)] sm:text-4xl">
                From original records to useful context.
              </h2>
            </div>
            <div className="mt-9 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {workflow.map((step) => (
                <article
                  className="rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] p-5"
                  key={step.number}
                >
                  <span className="text-[10px] font-bold tracking-[0.14em] text-[var(--accent)]">
                    STEP {step.number}
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-[var(--text)]">{step.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8" id="principles">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--purple)]">
                Built for clarity
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.05em] text-[var(--text)] sm:text-4xl">
                Keep evidence and assumptions in their place.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--muted)]">
                FileStory is designed to help people inspect information—not to make unsupported
                claims on its behalf.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  title: "Traceable to filings",
                  text: "Financial records, events, and AI citations retain their source filing references.",
                },
                {
                  title: "Missing means missing",
                  text: "Unavailable values and financial years are not silently converted to zero.",
                },
                {
                  title: "Facts vs. scenarios",
                  text: "Reported actuals, user-provided assumptions, and hypothetical projections are distinguished.",
                },
                {
                  title: "Transparent limitations",
                  text: "Data-quality flags, baseline forecasts, and model-generated explanations have clear caveats.",
                },
              ].map((principle) => (
                <article
                  className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"
                  key={principle.title}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--positive-soft)] text-[var(--positive)]">
                    <ShieldCheck size={16} />
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-[var(--text)]">{principle.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                    {principle.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
          <div className="mx-auto mt-8 max-w-7xl rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] p-4 text-xs leading-relaxed text-[var(--muted)] sm:px-5">
            <span className="font-semibold text-[var(--text)]">Demonstration data:</span> the
            supplied company dataset is fictional. Findings reflect the records provided and
            are not proof of misconduct, professional financial advice, or a guarantee of future
            performance.
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 rounded-[1.6rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow)] sm:flex-row sm:items-center sm:p-9">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--accent)]">
                <Building2 size={14} /> Your company workspace
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.05em] text-[var(--text)] sm:text-3xl">
                Ready to explore the filing story?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                Open the dashboard to review the available company records and follow the
                evidence through each feature.
              </p>
            </div>
            <Link
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-white shadow-md shadow-indigo-500/15 transition hover:-translate-y-0.5 hover:brightness-110"
              to="/app"
            >
              Get Started <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Footer />
      </div>
    </div>
  );
}
