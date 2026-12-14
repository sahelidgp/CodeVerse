import { useState } from "react";
import {
  BookOpenIcon,
  CheckIcon,
  Code2Icon,
  LoaderIcon,
  MessageSquarePlusIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { PROBLEMS } from "../data/problems";
import { getDifficultyBadgeClass } from "../lib/utils";

function CreateSessionModal({
  isOpen,
  onClose,
  roomConfig,
  setRoomConfig,
  onCreateRoom,
  isCreating,
}) {
  const problems = Object.values(PROBLEMS);
  const [query, setQuery] = useState("");

  if (!isOpen) return null;

  const isCustomMode = roomConfig.mode === "custom";

  const filteredProblems = problems.filter(
    (p) =>
      !query.trim() ||
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase()) ||
      p.difficulty.toLowerCase().includes(query.toLowerCase())
  );

  const canCreate = isCustomMode || Boolean(roomConfig.problem);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="cv-surface cv-reticle rounded-2xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#10f4a8]">
              // ROOM ORCHESTRATOR
            </div>
            <h3 className="font-bold text-2xl text-white mt-0.5">Launch Interview Room</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition"
            aria-label="Close modal"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[#070a10] border border-white/[0.08]">
          <button
            type="button"
            onClick={() => setRoomConfig({ ...roomConfig, mode: "custom" })}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              isCustomMode
                ? "bg-[#10f4a8]/15 text-[#10f4a8] border border-[#10f4a8]/35"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            <MessageSquarePlusIcon className="size-4" />
            <span>Open Room (Live Question)</span>
          </button>

          <button
            type="button"
            onClick={() => setRoomConfig({ ...roomConfig, mode: "preset" })}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              !isCustomMode
                ? "bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            <BookOpenIcon className="size-4" />
            <span>Preset Problem</span>
          </button>
        </div>

        {isCustomMode ? (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-mono text-slate-400 mb-1.5">
                  Room / Question Title (Optional)
                </label>
                <input
                  type="text"
                  value={roomConfig.customTitle}
                  onChange={(e) => setRoomConfig({ ...roomConfig, customTitle: e.target.value })}
                  placeholder="e.g., Frontend Round 1 — Array Deduplication"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070a10] border border-white/[0.08] focus:border-[#10f4a8]/50 focus:outline-none text-sm text-slate-200 placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5">Difficulty</label>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#070a10] border border-white/[0.08]">
                  {["Easy", "Medium", "Hard"].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setRoomConfig({ ...roomConfig, difficulty: level })}
                      className={`py-1.5 rounded-lg text-[11px] font-mono transition-all ${
                        roomConfig.difficulty === level
                          ? "bg-[#10f4a8] text-[#031911] font-bold"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                Initial Question Prompt (Optional — can also be typed live inside the room)
              </label>
              <textarea
                rows={4}
                value={roomConfig.customPrompt}
                onChange={(e) => setRoomConfig({ ...roomConfig, customPrompt: e.target.value })}
                placeholder="Type your interview question here, or leave blank and submit questions live once inside the room..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#070a10] border border-white/[0.08] focus:border-[#10f4a8]/50 focus:outline-none text-sm text-slate-200 placeholder:text-slate-500 resize-y"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#10f4a8]/[0.06] border border-[#10f4a8]/25 flex items-start gap-3">
              <Code2Icon className="size-5 text-[#10f4a8] mt-0.5 shrink-0" />
              <div className="text-xs space-y-1">
                <div className="font-mono text-[#10f4a8] uppercase tracking-wider">
                  OneCompiler IDE + Live Question Prompt Ready
                </div>
                <p className="text-slate-300">
                  Opens a live 1-on-1 room with OneCompiler (JavaScript, Python, Java, C++) and an
                  interviewer input bar to push any question directly onto the interviewee&apos;s
                  screen.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Problem Search */}
            <div className="relative">
              <SearchIcon className="size-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search problem by title, topic, or difficulty..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#070a10] border border-white/[0.08] focus:border-[#10f4a8]/50 focus:outline-none text-sm text-slate-200 placeholder:text-slate-500"
              />
            </div>

            {/* Clickable Problem Grid */}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {filteredProblems.map((problem) => {
                const isSelected = roomConfig.problem === problem.title;
                return (
                  <button
                    type="button"
                    key={problem.id}
                    onClick={() =>
                      setRoomConfig({
                        ...roomConfig,
                        difficulty: problem.difficulty,
                        problem: problem.title,
                      })
                    }
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? "bg-[#10f4a8]/10 border-[#10f4a8]/50"
                        : "bg-[#070a10] border-white/[0.07] hover:border-white/[0.18]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-white truncate">
                          {problem.title}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] ${getDifficultyBadgeClass(
                            problem.difficulty
                          )}`}
                        >
                          {problem.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">{problem.category}</p>
                    </div>

                    <div
                      className={`size-6 rounded-lg flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? "bg-[#10f4a8] border-[#10f4a8] text-[#031911]"
                          : "border-white/[0.1] text-transparent"
                      }`}
                    >
                      <CheckIcon className="size-3.5 stroke-[3]" />
                    </div>
                  </button>
                );
              })}
              {filteredProblems.length === 0 && (
                <p className="text-center py-6 text-sm text-slate-400">
                  No problems match &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>

            {/* Room Summary */}
            {roomConfig.problem && (
              <div className="p-4 rounded-xl bg-[#38bdf8]/[0.06] border border-[#38bdf8]/25 flex items-start gap-3">
                <Code2Icon className="size-5 text-[#38bdf8] mt-0.5 shrink-0" />
                <div className="text-xs space-y-1">
                  <div className="font-mono text-[#38bdf8] uppercase tracking-wider">
                    Room Configuration Ready
                  </div>
                  <p className="text-slate-200">
                    Problem: <span className="font-semibold">{roomConfig.problem}</span> (
                    {roomConfig.difficulty})
                  </p>
                  <p className="text-slate-400">
                    You can still submit custom follow-up questions live inside the room.
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.07]">
          <button
            type="button"
            className="px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:bg-white/[0.06] transition"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="px-5 py-2.5 rounded-xl bg-[#10f4a8] hover:bg-[#2ef8b6] disabled:opacity-40 disabled:cursor-not-allowed text-[#031911] font-bold text-sm transition flex items-center gap-2"
            onClick={onCreateRoom}
            disabled={isCreating || !canCreate}
          >
            {isCreating ? (
              <LoaderIcon className="size-4 animate-spin" />
            ) : (
              <PlusIcon className="size-4 stroke-[2.5]" />
            )}
            <span>{isCreating ? "Creating Room..." : "Create & Open Room"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateSessionModal;
