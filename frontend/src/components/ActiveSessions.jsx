import { useState } from "react";
import {
  ArrowRightIcon,
  Code2Icon,
  CrownIcon,
  LoaderIcon,
  SearchIcon,
  SparklesIcon,
  ZapIcon,
} from "lucide-react";
import { Link } from "react-router";
import { getDifficultyBadgeClass } from "../lib/utils";

function ActiveSessions({ sessions, isLoading, isUserInSession }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");

  const filteredSessions = sessions.filter((session) => {
    const matchesSearch =
      !searchQuery.trim() ||
      session.problem?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.host?.name?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDifficulty =
      difficultyFilter === "all" ||
      session.difficulty?.toLowerCase() === difficultyFilter.toLowerCase();

    return matchesSearch && matchesDifficulty;
  });

  return (
    <div className="cv-surface rounded-2xl p-6 h-full flex flex-col">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-[#10f4a8]/15 border border-[#10f4a8]/30 flex items-center justify-center">
            <ZapIcon className="size-5 text-[#10f4a8]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Live Room Lobby</h2>
            <p className="text-xs font-mono text-slate-400">
              {sessions.length} active {sessions.length === 1 ? "room" : "rooms"} synced
            </p>
          </div>
        </div>

        {/* DIFFICULTY FILTER PILLS */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#070a10] border border-white/[0.07]">
          {["all", "easy", "medium", "hard"].map((diff) => (
            <button
              key={diff}
              onClick={() => setDifficultyFilter(diff)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono capitalize transition-all ${
                difficultyFilter === diff
                  ? "bg-[#10f4a8]/20 text-[#10f4a8] border border-[#10f4a8]/30"
                  : "text-slate-400 hover:text-white border border-transparent"
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* SEARCH INPUT */}
      <div className="relative mb-4">
        <SearchIcon className="size-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter live rooms by problem or host..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#070a10] border border-white/[0.08] focus:border-[#10f4a8]/50 focus:outline-none text-sm text-slate-200 placeholder:text-slate-500"
        />
      </div>

      {/* ROOMS LIST */}
      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 flex-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <LoaderIcon className="size-9 animate-spin text-[#10f4a8]" />
          </div>
        ) : filteredSessions.length > 0 ? (
          filteredSessions.map((session) => {
            const isFull = session.participant && !isUserInSession(session);
            const inSession = isUserInSession(session);

            return (
              <div
                key={session._id}
                className="group rounded-xl bg-[#070a10]/90 border border-white/[0.07] hover:border-[#10f4a8]/40 p-4 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative size-12 shrink-0 rounded-xl bg-[#101724] border border-white/[0.08] flex items-center justify-center group-hover:border-[#10f4a8]/35 transition-colors">
                      <Code2Icon className="size-5 text-[#10f4a8]" />
                      <span
                        className={`absolute -top-1 -right-1 size-3 rounded-full border-2 border-[#070a10] ${
                          isFull ? "bg-[#fb7185]" : "bg-[#10f4a8]"
                        }`}
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-bold text-base text-white truncate">
                          {session.problem}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] capitalize ${getDifficultyBadgeClass(
                            session.difficulty
                          )}`}
                        >
                          {session.difficulty}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <CrownIcon className="size-3.5 text-[#f59e0b]" />
                          <span className="text-slate-300 font-medium">{session.host?.name}</span>
                        </span>

                        {/* Seat Dots */}
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <span className="flex items-center gap-1">
                            <span className="size-2 rounded-full bg-[#10f4a8]" />
                            <span
                              className={`size-2 rounded-full ${
                                session.participant ? "bg-[#10f4a8]" : "bg-slate-600"
                              }`}
                            />
                          </span>
                          <span>{session.participant ? "2/2" : "1/2"} seats</span>
                        </span>

                        <span
                          className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                            isFull
                              ? "bg-[#fb7185]/15 text-[#fb7185]"
                              : "bg-[#10f4a8]/10 text-[#10f4a8]"
                          }`}
                        >
                          {isFull ? "FULL" : "OPEN"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {isFull ? (
                    <button
                      disabled
                      className="px-4 py-2 rounded-lg bg-slate-800/70 text-slate-500 text-xs font-mono cursor-not-allowed"
                    >
                      Room Full
                    </button>
                  ) : (
                    <Link
                      to={`/session/${session._id}`}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 shrink-0 ${
                        inSession
                          ? "bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 hover:bg-[#38bdf8]/25"
                          : "bg-[#10f4a8] text-[#031911] hover:bg-[#2ef8b6]"
                      }`}
                    >
                      <span>{inSession ? "Rejoin Room" : "Join Room"}</span>
                      <ArrowRightIcon className="size-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-14 border border-dashed border-white/[0.08] rounded-xl">
            <div className="size-14 mx-auto mb-3 rounded-2xl bg-[#10f4a8]/10 border border-[#10f4a8]/20 flex items-center justify-center">
              <SparklesIcon className="size-6 text-[#10f4a8]/70" />
            </div>
            <p className="text-base font-semibold text-slate-200 mb-1">
              {sessions.length === 0 ? "No active rooms right now" : "No matching rooms"}
            </p>
            <p className="text-xs text-slate-400">
              {sessions.length === 0
                ? "Click New Session above to start a 1-on-1 interview."
                : "Try clearing your search or difficulty filter."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ActiveSessions;
