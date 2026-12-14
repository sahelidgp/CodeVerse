import { ActivityIcon, TrophyIcon, UsersIcon } from "lucide-react";

function StatsCards({ activeSessionsCount, recentSessionsCount }) {
  const activeBars = [35, 55, 45, 78, 62, 90, 74];
  const recentBars = [30, 42, 68, 52, 74, 86, 95];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 h-full">
      {/* Active Rooms Telemetry */}
      <div className="cv-surface cv-surface-hover rounded-2xl p-6 flex flex-col justify-between">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-xl bg-[#10f4a8]/10 border border-[#10f4a8]/25 flex items-center justify-center">
              <UsersIcon className="size-5 text-[#10f4a8]" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Telemetry // 01
              </div>
              <div className="text-sm font-semibold text-slate-200">Active Rooms</div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#10f4a8]/10 border border-[#10f4a8]/30 text-[11px] font-mono text-[#10f4a8]">
            <span className="size-1.5 rounded-full bg-[#10f4a8] animate-pulse" />
            LIVE
          </span>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-4xl font-bold font-mono tabular-nums text-white">
              {activeSessionsCount}
            </div>
            <p className="text-xs text-slate-400 mt-1">Open or in-progress lobbies</p>
          </div>

          <div className="flex items-end gap-1 h-10" aria-hidden="true">
            {activeBars.map((val, idx) => (
              <span
                key={idx}
                style={{ height: `${val}%` }}
                className={`w-1.5 rounded-sm ${
                  idx === activeBars.length - 1 ? "bg-[#10f4a8]" : "bg-[#10f4a8]/30"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Total Sessions Telemetry */}
      <div className="cv-surface cv-surface-hover rounded-2xl p-6 flex flex-col justify-between">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/25 flex items-center justify-center">
              <TrophyIcon className="size-5 text-[#38bdf8]" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Telemetry // 02
              </div>
              <div className="text-sm font-semibold text-slate-200">Your Sessions</div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#38bdf8]/10 border border-[#38bdf8]/25 text-[11px] font-mono text-[#38bdf8]">
            <ActivityIcon className="size-3" />
            LOGGED
          </span>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-4xl font-bold font-mono tabular-nums text-white">
              {recentSessionsCount}
            </div>
            <p className="text-xs text-slate-400 mt-1">Interviews hosted or joined</p>
          </div>

          <div className="flex items-end gap-1 h-10" aria-hidden="true">
            {recentBars.map((val, idx) => (
              <span
                key={idx}
                style={{ height: `${val}%` }}
                className={`w-1.5 rounded-sm ${
                  idx === recentBars.length - 1 ? "bg-[#38bdf8]" : "bg-[#38bdf8]/30"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StatsCards;
