import { FileTextIcon, LayersIcon, ShieldAlertIcon } from "lucide-react";
import { getDifficultyBadgeClass } from "../lib/utils";

function ProblemDescription({ problem, currentProblemId, onProblemChange, allProblems }) {
  return (
    <div className="h-full overflow-y-auto bg-[#090c13] text-[#e6edf7]">
      {/* HEADER SECTION */}
      <div className="p-5 sm:p-6 bg-[#0d111a] border-b border-white/[0.08]">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
              {problem.category}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {problem.title}
            </h1>
          </div>
          <span
            className={`px-2.5 py-1 rounded-md text-xs ${getDifficultyBadgeClass(
              problem.difficulty
            )}`}
          >
            {problem.difficulty}
          </span>
        </div>

        {/* Problem Switcher */}
        <div className="mt-4">
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1.5">
            Switch Challenge
          </label>
          <select
            className="w-full px-3 py-2 rounded-xl bg-[#07090e] border border-white/[0.1] focus:border-[#10f4a8]/50 focus:outline-none text-sm text-slate-200 font-medium"
            value={currentProblemId}
            onChange={(e) => onProblemChange(e.target.value)}
          >
            {allProblems.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#0d111a] text-slate-200">
                {p.title} ({p.difficulty})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* DESCRIPTION */}
        <section className="rounded-xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10f4a8] mb-3">
            <FileTextIcon className="size-4" />
            <h2>Problem Statement</h2>
          </div>

          <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-slate-200/90">
            <p>{problem.description.text}</p>
            {problem.description.notes.map((note, idx) => (
              <p key={idx} className="text-slate-300/80">
                {note}
              </p>
            ))}
          </div>
        </section>

        {/* EXAMPLES */}
        <section className="rounded-xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#38bdf8] mb-4">
            <LayersIcon className="size-4" />
            <h2>Examples</h2>
          </div>

          <div className="space-y-3.5">
            {problem.examples.map((example, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#07090e] border border-white/[0.06] p-4 space-y-2"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded bg-[#38bdf8]/10 text-[#38bdf8] font-mono text-[11px]">
                    CASE {idx + 1}
                  </span>
                </div>

                <div className="font-mono text-xs sm:text-sm space-y-1.5">
                  <div className="flex gap-2">
                    <span className="text-[#10f4a8] font-semibold min-w-[74px]">Input:</span>
                    <span className="text-slate-200 break-all">{example.input}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[#38bdf8] font-semibold min-w-[74px]">Output:</span>
                    <span className="text-slate-200 break-all">{example.output}</span>
                  </div>
                </div>

                {example.explanation && (
                  <div className="pt-2 mt-2 border-t border-white/[0.06] text-xs text-slate-400">
                    <span className="font-semibold text-slate-300">Explanation: </span>
                    {example.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* CONSTRAINTS */}
        <section className="rounded-xl bg-[#0d111a] border border-white/[0.07] p-5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#f59e0b] mb-3">
            <ShieldAlertIcon className="size-4" />
            <h2>Constraints</h2>
          </div>
          <ul className="space-y-2">
            {problem.constraints.map((constraint, idx) => (
              <li
                key={idx}
                className="flex items-center gap-2.5 text-xs sm:text-sm font-mono text-slate-300 bg-[#07090e] border border-white/[0.05] rounded-lg px-3 py-2"
              >
                <span className="size-1.5 rounded-full bg-[#f59e0b] shrink-0" />
                <code>{constraint}</code>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export default ProblemDescription;
