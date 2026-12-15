import { Link, useLocation } from "react-router";
import { BookOpenIcon, LayoutDashboardIcon, TerminalIcon } from "lucide-react";
import { UserButton } from "@clerk/clerk-react";
import BrandLogo from "./BrandLogo";

function Navbar() {
  const location = useLocation();

  const isActive = (path) =>
    path === "/problems"
      ? location.pathname === "/problems" || location.pathname.startsWith("/problem/")
      : location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-[#07090e]/85 backdrop-blur-xl border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* LOGO */}
        <Link to="/" className="group transition-transform duration-200 hover:translate-x-0.5">
          <BrandLogo size="sm" />
        </Link>

        {/* CENTER COMMAND NAVIGATION */}
        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-1 p-1 rounded-xl bg-[#0d121c] border border-white/[0.07]"
        >
          <Link
            to="/problems"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              isActive("/problems")
                ? "bg-[#10f4a8]/15 text-[#10f4a8] border border-[#10f4a8]/30 shadow-[0_0_20px_rgba(16,244,168,0.12)]"
                : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
            }`}
          >
            <BookOpenIcon className="size-4" />
            <span className="hidden sm:inline">Problems</span>
          </Link>

          <Link
            to="/compiler"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              isActive("/compiler")
                ? "bg-[#10f4a8]/15 text-[#10f4a8] border border-[#10f4a8]/30 shadow-[0_0_20px_rgba(16,244,168,0.12)]"
                : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
            }`}
          >
            <TerminalIcon className="size-4" />
            <span className="hidden sm:inline">Compiler</span>
          </Link>

          <Link
            to="/dashboard"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              isActive("/dashboard")
                ? "bg-[#10f4a8]/15 text-[#10f4a8] border border-[#10f4a8]/30 shadow-[0_0_20px_rgba(16,244,168,0.12)]"
                : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
            }`}
          >
            <LayoutDashboardIcon className="size-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
        </nav>

        {/* RIGHT TELEMETRY + USER */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0d121c] border border-white/[0.06] text-[11px] font-mono text-slate-400">
            <span className="size-2 rounded-full bg-[#10f4a8] animate-pulse" />
            <span>ENGINE</span>
            <span className="text-[#10f4a8]">READY</span>
          </div>

          {location.pathname.startsWith("/session/") && (
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#38bdf8]/10 border border-[#38bdf8]/25 text-[11px] font-mono text-[#38bdf8]">
              <TerminalIcon className="size-3.5" />
              <span>LIVE ROOM</span>
            </div>
          )}

          <div className="flex items-center pl-2 border-l border-white/[0.08]">
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "size-8 ring-1 ring-[#10f4a8]/40 hover:ring-[#10f4a8] transition",
                },
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
