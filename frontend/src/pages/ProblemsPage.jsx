import { useState } from "react";
import { Link } from "react-router";
import Navbar from "../components/Navbar";

import { LANGUAGE_CONFIG, PROBLEMS } from "../data/problems";
import { ChevronRightIcon, Code2Icon, SearchIcon, TerminalIcon } from "lucide-react";
import { getDifficultyBadgeClass } from "../lib/utils";

function ProblemsPage() {
  const problems = Object.values(PROBLEMS);
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");

  const easyProblemsCount = problems.filter((p) => p.difficulty === "Easy").length;
  const mediumProblemsCount = problems.filter((p) => p.difficulty === "Medium").length;
  const hardProblemsCount = problems.filter((p) => p.difficulty === "Hard").length;

  const filteredProblems = problems.filter((problem) => {
    const matchesDifficulty =
      difficultyFilter === "All" || problem.difficulty === difficultyFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      problem.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      problem.description.text.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesDifficulty && matchesSearch;
  });

  return (
    <div className="min-h-screen cv-grid-bg text-[#e6edf7]">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* HEADER + TELEMETRY SUMMARY */}
        <div className="cv-surface cv-reticle rounded-2xl p-6 sm:p-8 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#38bdf8]/10 border border-[#38bdf8]/25 text-[11px] font-mono text-[#38bdf8] mb-3">
                <TerminalIcon className="size-3.5" />
                <span>PROBLEM_ARCHIVE // SOLO IDE MODE</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Practice Problems
              </h1>
              <p className="text-slate-400 text-sm sm:text-base mt-1.5">
                Pick a challenge, write your solution in Monaco, and verify against real test cases.
              </p>
              <Link
                to="/compiler"
                className="inline-flex items-center gap-1.5 mt-3 text-xs font-mono text-[#10f4a8] hover:underline"
              >
                <TerminalIcon className="size-3.5" />
                <span>Or open a blank Solo Online Compiler →</span>
              </Link>
            </div>

            {/* Compact Difficulty Telemetry */}
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3 shrink-0">
              <div className="px-3.5 py-2.5 rounded-xl bg-[#070a10] border border-white/[0.07] text-center">
                <div className="text-xl font-bold font-mono text-white">{problems.length}</div>
                <div className="text-[11px] font-mono text-slate-400">TOTAL</div>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-[#070a10] border border-[#10f4a8]/20 text-center">
                <div className="text-xl font-bold font-mono text-[#10f4a8]">{easyProblemsCount}</div>
                <div className="text-[11px] font-mono text-slate-400">EASY</div>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-[#070a10] border border-[#f59e0b]/20 text-center">
                <div className="text-xl font-bold font-mono text-[#fbbf24]">
                  {mediumProblemsCount}
                </div>
                <div className="text-[11px] font-mono text-slate-400">MED</div>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-[#070a10] border border-[#fb7185]/20 text-center">
                <div className="text-xl font-bold font-mono text-[#fb7185]">{hardProblemsCount}</div>
                <div className="text-[11px] font-mono text-slate-400">HARD</div>
              </div>
            </div>
          </div>

          {/* SEARCH + DIFFICULTY FILTER BAR */}
          <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <SearchIcon className="size-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by problem name, pattern (Hash Table, Two Pointers)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#070a10] border border-white/[0.08] focus:border-[#10f4a8]/50 focus:outline-none text-sm text-slate-200 placeholder:text-slate-500"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#070a10] border border-white/[0.08] self-start sm:self-auto">
              {["All", "Easy", "Medium", "Hard"].map((diff) => (
                <button
                  key={diff}
                  onClick={() => setDifficultyFilter(diff)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                    difficultyFilter === diff
                      ? "bg-[#10f4a8] text-[#031911] font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PROBLEMS MATRIX */}
        <div className="space-y-3.5">
          {filteredProblems.map((problem, idx) => (
            <Link
              key={problem.id}
              to={`/problem/${problem.id}`}
              className="group block cv-surface cv-surface-hover rounded-2xl p-5 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {/* Index + Icon */}
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div className="size-12 rounded-xl bg-[#070a10] border border-white/[0.08] group-hover:border-[#10f4a8]/40 flex items-center justify-center transition-colors">
                      <Code2Icon className="size-5 text-[#10f4a8]" />
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">
                      #{String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                      <h2 className="text-lg sm:text-xl font-bold text-white group-hover:text-[#10f4a8] transition-colors">
                        {problem.title}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[11px] ${getDifficultyBadgeClass(
                          problem.difficulty
                        )}`}
                      >
                        {problem.difficulty}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{problem.category}</span>
                    </div>

                    <p className="text-sm text-slate-300/80 line-clamp-2 leading-relaxed">
                      {problem.description.text}
                    </p>

                    {/* Supported Languages + Examples */}
                    <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-white/[0.05]">
                      <div className="flex items-center gap-1.5">
                        {Object.entries(LANGUAGE_CONFIG).map(([key, lang]) => (
                          <img
                            key={key}
                            src={lang.icon}
                            alt={lang.name}
                            title={lang.name}
                            className="size-4 object-contain opacity-80"
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        {problem.examples.length} test cases • {problem.constraints.length}{" "}
                        constraints
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action */}
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#070a10] border border-white/[0.08] group-hover:border-[#10f4a8]/40 group-hover:bg-[#10f4a8]/10 text-sm font-mono text-[#10f4a8] transition-all self-start sm:self-center shrink-0">
                  <span>Open IDE</span>
                  <ChevronRightIcon className="size-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}

          {filteredProblems.length === 0 && (
            <div className="cv-surface rounded-2xl p-12 text-center">
              <p className="text-base font-semibold text-slate-200 mb-1">No problems found</p>
              <p className="text-xs text-slate-400">
                Try adjusting your search query or difficulty filter.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProblemsPage;
