import AIChat from "../components/ai/AIChat";
import AIInsightCard from "../components/ai/AIInsightCard";
import { useCompanyData } from "../hooks/useCompanyData";

export default function AIAnalyst() {
  const { company } = useCompanyData();
  return (
    <div className="space-y-6 sm:space-y-7">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[var(--purple)]">
          Evidence-grounded analysis
        </p>
        <h1 className="mt-1 text-[clamp(1.55rem,3vw,2rem)] font-bold tracking-[-0.055em] text-[var(--text)]">
          AI Financial Strategy Analyst
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          Explore the company’s reported financial story, filing evidence, and
          completed What-If scenarios. The analyst explains evidence; it does
          not calculate financial results.
        </p>
      </header>
      <AIInsightCard company={company} />
      <AIChat />
    </div>
  );
}

