import { useUser } from "@clerk/clerk-react";
import { Link } from "react-router";
import { ArrowRightIcon, BookOpenIcon, PlusIcon, RadioIcon, TerminalIcon } from "lucide-react";

function WelcomeSection({ onCreateSession }) {
  const { user } = useUser();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-7">
      <div className="cv-surface cv-reticle rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#10f4a8]/10 border border-[#10f4a8]/25 text-[11px] font-mono text-[#10f4a8]">
            <RadioIcon className="size-3 animate-pulse" />
            <span>COMMAND_CENTER // OPERATOR: {(user?.firstName || "DEV").toUpperCase()}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Welcome back,{" "}
            <span className="text-[#10f4a8]">{user?.firstName || "there"}</span>.
          </h1>

          <p className="text-slate-400 text-sm sm:text-base max-w-xl">
            Spin up a 1-on-1 interview room, jump into an open peer session, or sharpen algorithms
            in solo IDE mode.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/compiler"
            className="px-4 py-3 rounded-xl bg-[#070a10] border border-white/[0.1] hover:border-[#10f4a8]/50 text-slate-200 text-sm font-semibold transition-all flex items-center gap-2"
          >
            <TerminalIcon className="size-4 text-[#10f4a8]" />
            <span>Solo Compiler</span>
          </Link>

          <Link
            to="/problems"
            className="px-4 py-3 rounded-xl bg-[#070a10] border border-white/[0.1] hover:border-[#38bdf8]/50 text-slate-200 text-sm font-semibold transition-all flex items-center gap-2"
          >
            <BookOpenIcon className="size-4 text-[#38bdf8]" />
            <span>Solo Practice</span>
          </Link>

          <button
            onClick={onCreateSession}
            className="group px-5 py-3 rounded-xl bg-[#10f4a8] hover:bg-[#2ef8b6] text-[#031911] font-bold text-sm shadow-[0_0_25px_rgba(16,244,168,0.28)] transition-all flex items-center gap-2"
          >
            <PlusIcon className="size-4 stroke-[2.5]" />
            <span>New Session</span>
            <ArrowRightIcon className="size-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default WelcomeSection;
