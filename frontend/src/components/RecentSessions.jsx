import { ArrowUpRightIcon, ClockIcon, Code2Icon, LoaderIcon, TrophyIcon, UsersIcon } from "lucide-react";
import { Link } from "react-router";
import { getDifficultyBadgeClass } from "../lib/utils";
import { formatDistanceToNow } from "date-fns";

function RecentSessions({ sessions, isLoading }) {
  return (
    <section className="cv-surface rounded-2xl p-6 mt-6">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-[#38bdf8]/15 border border-[#38bdf8]/30 flex items-center justify-center">
            <ClockIcon className="size-5 text-[#38bdf8]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Session Dossier</h2>
            <p className="text-xs font-mono text-slate-400">Recent collaborative runs & history</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center py-16">
            <LoaderIcon className="size-9 animate-spin text-[#10f4a8]" />
          </div>
        ) : sessions.length > 0 ? (
          sessions.map((session) => {
            const isActive = session.status === "active";

            return (
              <div
                key={session._id}
                className={`rounded-xl p-5 border transition-all flex flex-col justify-between ${
                  isActive
                    ? "bg-[#10f4a8]/[0.05] border-[#10f4a8]/35 hover:border-[#10f4a8]/60"
                    : "bg-[#070a10] border-white/[0.07] hover:border-white/[0.16]"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`size-11 shrink-0 rounded-xl flex items-center justify-center border ${
                          isActive
                            ? "bg-[#10f4a8]/15 border-[#10f4a8]/35 text-[#10f4a8]"
                            : "bg-[#101724] border-white/[0.08] text-[#38bdf8]"
                        }`}
                      >
                        <Code2Icon className="size-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-white truncate mb-1">
                          {session.problem}
                        </h3>
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] capitalize ${getDifficultyBadgeClass(
                            session.difficulty
                          )}`}
                        >
                          {session.difficulty}
                        </span>
                      </div>
                    </div>

                    {isActive && (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#10f4a8]/15 text-[#10f4a8] text-[10px] font-mono">
                        <span className="size-1.5 rounded-full bg-[#10f4a8] animate-pulse" />
                        LIVE
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-xs text-slate-400 mb-4">
                    <div className="flex items-center gap-2">
                      <ClockIcon className="size-3.5 text-slate-500" />
                      <span>
                        {formatDistanceToNow(new Date(session.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UsersIcon className="size-3.5 text-slate-500" />
                      <span>
                        {session.participant ? "2" : "1"} participant
                        {session.participant ? "s" : ""}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-xs">
                  <span className="font-mono uppercase tracking-wider text-slate-500">
                    {isActive ? "In Progress" : "Completed"}
                  </span>

                  {isActive ? (
                    <Link
                      to={`/session/${session._id}`}
                      className="inline-flex items-center gap-1 font-mono text-[#10f4a8] hover:underline"
                    >
                      Resume <ArrowUpRightIcon className="size-3.5" />
                    </Link>
                  ) : (
                    <span className="font-mono text-slate-500">
                      {new Date(session.updatedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center py-14 border border-dashed border-white/[0.08] rounded-xl">
            <div className="size-14 mx-auto mb-3 rounded-2xl bg-[#38bdf8]/10 border border-[#38bdf8]/20 flex items-center justify-center">
              <TrophyIcon className="size-6 text-[#38bdf8]/70" />
            </div>
            <p className="text-base font-semibold text-slate-200 mb-1">No past sessions yet</p>
            <p className="text-xs text-slate-400">
              Completed interview sessions will be archived here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default RecentSessions;
