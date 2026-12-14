import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  Code2Icon,
  CpuIcon,
  PlayIcon,
  RadioIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TerminalIcon,
  UsersIcon,
  VideoIcon,
  XIcon,
} from "lucide-react";
import { SignInButton } from "@clerk/clerk-react";
import BrandLogo from "../components/BrandLogo";

const SHOWCASE_TABS = [
  {
    id: "editor",
    index: "01",
    label: "Pair Editor",
    title: "Monaco IDE tuned for technical interviews",
    description:
      "Write, refactor, and trace algorithms with VS Code's editing engine, instant language switching, and crisp multi-pane resizing.",
    filename: "two_sum.js",
    code: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
}`,
    meta: "O(n) time • O(n) space",
  },
  {
    id: "runner",
    index: "02",
    label: "Instant Judge",
    title: "One-click multi-language test verification",
    description:
      "Execute JavaScript, Python, and Java right inside the workspace with per-case pass/fail inspection and raw stdout diagnostics.",
    filename: "test_runner.log",
    code: `$ codeverse run --lang=javascript
✓ Case 1  nums=[2,7,11,15], target=9   -> [0,1]   (12ms)
✓ Case 2  nums=[3,2,4], target=6       -> [1,2]   (9ms)
✓ Case 3  nums=[3,3], target=6         -> [0,1]   (8ms)
STATUS: ACCEPTED (3/3 passed)`,
    meta: "JavaScript • Python • Java",
  },
  {
    id: "session",
    index: "03",
    label: "Live Video + Chat",
    title: "Low-latency 1-on-1 interview rooms",
    description:
      "Spin up an isolated room in seconds with integrated HD video, screen sharing, and real-time session chat alongside the code.",
    filename: "room://interview-84a",
    code: `[13:02:10] Host joined room (Saheli)
[13:02:14] Candidate connected • 1080p60 WebRTC
[13:02:18] Problem locked: Container With Most Water
[13:02:22] Stream chat channel synchronized ✓`,
    meta: "1-on-1 • WebRTC + Stream",
  },
];

function HomePage() {
  const [activeTab, setActiveTab] = useState("editor");
  const [showDemoModal, setShowDemoModal] = useState(false);

  const currentShowcase = SHOWCASE_TABS.find((t) => t.id === activeTab) || SHOWCASE_TABS[0];

  return (
    <div className="min-h-screen cv-grid-bg text-[#e6edf7] flex flex-col">
      {/* TOP BAR */}
      <header className="sticky top-0 z-50 bg-[#07090e]/80 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="group transition-transform duration-200 hover:translate-x-0.5">
            <BrandLogo />
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
            <a href="#playground" className="hover:text-[#10f4a8] transition-colors">
              Architecture
            </a>
            <a href="#features" className="hover:text-[#10f4a8] transition-colors">
              Capabilities
            </a>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded-full bg-[#10f4a8]/10 text-[#10f4a8] border border-[#10f4a8]/20">
              <span className="size-1.5 rounded-full bg-[#10f4a8] animate-pulse" />
              4 RUNTIMES ONLINE
            </span>
          </div>

          <SignInButton mode="modal">
            <button className="group px-4 sm:px-5 py-2.5 rounded-xl bg-[#10f4a8] text-[#031911] font-semibold text-sm shadow-[0_0_24px_rgba(16,244,168,0.28)] hover:shadow-[0_0_32px_rgba(16,244,168,0.45)] hover:bg-[#2ef8b6] transition-all duration-200 flex items-center gap-2">
              <span>Launch Studio</span>
              <ArrowRightIcon className="size-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </SignInButton>
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-6 space-y-7">
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#0d141f] border border-[#10f4a8]/30 text-xs font-mono text-[#10f4a8]">
                <RadioIcon className="size-3.5 animate-pulse" />
                <span>LIVE_SYNC_ENGINE // PEER INTERVIEW WORKSPACE</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06]">
                Pair program at{" "}
                <span className="relative inline-block text-[#10f4a8]">
                  thought speed
                  <span className="absolute left-0 -bottom-1 w-full h-[3px] bg-gradient-to-r from-[#10f4a8] to-[#38bdf8] rounded-full" />
                </span>
                <span className="text-slate-400">.</span>
              </h1>

              <p className="text-lg text-slate-300/85 leading-relaxed max-w-xl">
                CodeVerse fuses a VS Code-grade Monaco workspace, instant multi-language test
                execution, and crystal-clear 1-on-1 video rooms into one distraction-free dark
                studio.
              </p>

              {/* RUNTIME CHIPS */}
              <div className="flex flex-wrap items-center gap-2.5">
                {[
                  { name: "JavaScript", icon: "/javascript.png" },
                  { name: "Python", icon: "/python.png" },
                  { name: "Java", icon: "/java.png" },
                  { name: "C++", icon: "/cpp.svg" },
                ].map((lang) => (
                  <div
                    key={lang.name}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0d121c] border border-white/[0.08] text-xs font-mono text-slate-300"
                  >
                    <img src={lang.icon} alt={lang.name} className="size-4 object-contain" />
                    <span>{lang.name}</span>
                  </div>
                ))}
                <span className="text-xs font-mono text-slate-500 px-2">+ WebRTC Video & Chat</span>
              </div>

              {/* CTA BUTTONS */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <SignInButton mode="modal">
                  <button className="group px-6 py-3.5 rounded-xl bg-[#10f4a8] text-[#031911] font-bold text-sm sm:text-base shadow-[0_0_30px_rgba(16,244,168,0.28)] hover:bg-[#2ef8b6] transition-all flex items-center gap-2.5">
                    <span>Start Coding Now</span>
                    <ArrowRightIcon className="size-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </SignInButton>

                <button
                  onClick={() => setShowDemoModal(true)}
                  className="px-6 py-3.5 rounded-xl bg-[#0d121c] border border-white/[0.12] hover:border-[#38bdf8]/50 text-slate-200 font-semibold text-sm sm:text-base transition-all flex items-center gap-2.5"
                >
                  <PlayIcon className="size-4 text-[#38bdf8]" />
                  <span>Interactive Preview</span>
                </button>
              </div>

              {/* TELEMETRY METRICS BAR */}
              <div className="grid grid-cols-3 gap-3 pt-3 max-w-lg">
                <div className="cv-surface rounded-xl p-3.5">
                  <div className="text-2xl font-bold font-mono text-[#10f4a8]">10K+</div>
                  <div className="text-xs text-slate-400 mt-0.5">Developers</div>
                </div>
                <div className="cv-surface rounded-xl p-3.5">
                  <div className="text-2xl font-bold font-mono text-[#38bdf8]">50K+</div>
                  <div className="text-xs text-slate-400 mt-0.5">Live Rooms</div>
                </div>
                <div className="cv-surface rounded-xl p-3.5">
                  <div className="text-2xl font-bold font-mono text-[#f59e0b]">99.9%</div>
                  <div className="text-xs text-slate-400 mt-0.5">Uptime SLA</div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: TELEMETRY IDE FRAME */}
            <div className="lg:col-span-6 relative">
              <div className="absolute -inset-4 bg-gradient-to-tr from-[#10f4a8]/15 via-[#38bdf8]/10 to-transparent blur-3xl rounded-full pointer-events-none" />

              <div className="relative cv-surface cv-reticle rounded-2xl p-2.5">
                {/* Window Chrome Header */}
                <div className="flex items-center justify-between px-3 py-2 mb-2 rounded-xl bg-[#070a10] border border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-[#fb7185]/80" />
                    <span className="size-2.5 rounded-full bg-[#fbbf24]/80" />
                    <span className="size-2.5 rounded-full bg-[#10f4a8]/80" />
                    <span className="ml-2 text-[11px] font-mono text-slate-400">
                      session://codeverse-live
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-[#10f4a8]">
                    <span className="size-1.5 rounded-full bg-[#10f4a8] animate-ping" />
                    <span>2 PEERS ACTIVE</span>
                  </div>
                </div>

                {/* Main Hero Visual */}
                <div className="relative overflow-hidden rounded-xl border border-white/[0.08]">
                  <img
                    src="/my_hero.png"
                    alt="CodeVerse Live Collaborative Interview Platform"
                    className="w-full object-cover"
                  />

                  {/* Subtle HUD Overlay Chips */}
                  <div className="hidden sm:flex items-center gap-2 absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#07090e]/85 backdrop-blur-md border border-white/10 text-[11px] font-mono text-slate-200">
                    <VideoIcon className="size-3.5 text-[#38bdf8]" />
                    <span>1080p60 • E2E</span>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#07090e]/90 backdrop-blur-md border border-[#10f4a8]/35 text-xs font-mono text-[#10f4a8] shadow-lg animate-cv-float">
                    <CheckCircle2Icon className="size-3.5" />
                    <span>All tests passed (11ms)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE ARCHITECTURE SHOWCASE */}
        <section id="playground" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="cv-surface rounded-3xl p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div>
                <div className="text-xs font-mono uppercase tracking-widest text-[#38bdf8] mb-2">
                  // SYSTEM ARCHITECTURE
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                  Inspect the workspace before you sign in
                </h2>
              </div>

              {/* Interactive Switcher */}
              <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-[#070a10] border border-white/[0.07]">
                {SHOWCASE_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-mono transition-all ${
                      activeTab === tab.id
                        ? "bg-[#10f4a8] text-[#031911] font-bold shadow-[0_0_20px_rgba(16,244,168,0.25)]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {tab.index} / {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded-2xl bg-[#070a10] border border-white/[0.07]">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-2 text-xs font-mono px-2.5 py-1 rounded bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/20">
                    <TerminalIcon className="size-3.5" />
                    {currentShowcase.meta}
                  </span>
                  <h3 className="text-2xl font-bold text-white">{currentShowcase.title}</h3>
                  <p className="text-slate-400 leading-relaxed">{currentShowcase.description}</p>
                </div>

                <div className="pt-6 mt-6 border-t border-white/[0.06] flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500">
                    Ready in &lt; 2 seconds
                  </span>
                  <SignInButton mode="modal">
                    <button className="text-xs font-mono text-[#10f4a8] hover:underline flex items-center gap-1">
                      Try live workspace <ArrowRightIcon className="size-3.5" />
                    </button>
                  </SignInButton>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl bg-[#05070b] border border-white/[0.08] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between px-4 py-2.5 bg-[#0c111b] border-b border-white/[0.06]">
                  <span className="text-xs font-mono text-slate-300">
                    {currentShowcase.filename}
                  </span>
                  <span className="text-[11px] font-mono text-[#10f4a8]">UTF-8 • READONLY DEMO</span>
                </div>
                <pre className="p-5 text-xs sm:text-sm font-mono text-slate-200 overflow-x-auto leading-relaxed flex-1">
                  <code>{currentShowcase.code}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* BENTO CAPABILITIES */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-[#10f4a8] mb-2">
                // CORE CAPABILITIES
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Engineered for signal, not noise.
              </h2>
            </div>
            <p className="text-slate-400 max-w-md text-sm sm:text-base">
              Every surface is built for live technical interviews—zero context switching between
              tabs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="cv-surface cv-surface-hover rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="size-11 rounded-xl bg-[#10f4a8]/10 border border-[#10f4a8]/25 flex items-center justify-center">
                    <VideoIcon className="size-5 text-[#10f4a8]" />
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">MOD_01</span>
                </div>
                <h3 className="text-xl font-bold mb-2">HD Video & Session Chat</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Powered by Stream Video & Chat SDKs for crisp face-to-face walkthroughs and
                  persistent snippet sharing.
                </p>
              </div>

              <div className="mt-6 p-3 rounded-xl bg-[#070a10] border border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {[40, 75, 55, 90, 60, 80, 45].map((h, i) => (
                    <span
                      key={i}
                      style={{ height: `${Math.round(h * 0.22)}px` }}
                      className="w-1 rounded-full bg-[#10f4a8]/75"
                    />
                  ))}
                </div>
                <span className="text-[11px] font-mono text-[#10f4a8]">AUDIO_CLEAR</span>
              </div>
            </div>

            {/* Card 2 */}
            <div className="cv-surface cv-surface-hover rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="size-11 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/25 flex items-center justify-center">
                    <Code2Icon className="size-5 text-[#38bdf8]" />
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">MOD_02</span>
                </div>
                <h3 className="text-xl font-bold mb-2">Monaco + Instant Runner</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Intelligent syntax highlighting paired with automated test-case matching across
                  JavaScript, Python, and Java.
                </p>
              </div>

              <div className="mt-6 p-3 rounded-xl bg-[#070a10] border border-white/[0.06] flex items-center justify-between font-mono text-[11px]">
                <span className="text-slate-400">OneCompiler API</span>
                <span className="px-2 py-0.5 rounded bg-[#38bdf8]/15 text-[#38bdf8]">
                  RUN &lt; 1s
                </span>
              </div>
            </div>

            {/* Card 3 */}
            <div className="cv-surface cv-surface-hover rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="size-11 rounded-xl bg-[#f59e0b]/10 border border-[#f59e0b]/25 flex items-center justify-center">
                    <UsersIcon className="size-5 text-[#f59e0b]" />
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">MOD_03</span>
                </div>
                <h3 className="text-xl font-bold mb-2">1-on-1 Room Orchestration</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Create curated problem rooms, track live seat availability, and review past
                  interview sessions from your command dashboard.
                </p>
              </div>

              <div className="mt-6 p-3 rounded-xl bg-[#070a10] border border-white/[0.06] flex items-center justify-between font-mono text-[11px]">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <ShieldCheckIcon className="size-3.5 text-[#f59e0b]" /> Clerk Auth
                </span>
                <span className="text-[#f59e0b]">2/2 SEATS</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.07] bg-[#05070b]/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <div className="flex items-center gap-2">
            <CpuIcon className="size-4 text-[#10f4a8]" />
            <span>CodeVerse // Collaborative Technical Interview Studio</span>
          </div>
          <span>Monaco • Stream Video • Clerk • OneCompiler</span>
        </div>
      </footer>

      {/* INTERACTIVE PREVIEW MODAL */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="cv-surface cv-reticle rounded-2xl max-w-3xl w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <SparklesIcon className="size-5 text-[#10f4a8]" />
                <h3 className="text-lg font-bold">CodeVerse Workspace Walkthrough</h3>
              </div>
              <button
                onClick={() => setShowDemoModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                aria-label="Close preview"
              >
                <XIcon className="size-5" />
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-white/10 bg-[#05070b]">
              <img
                src="/code_execution.png"
                alt="CodeVerse Execution Preview"
                className="w-full max-h-[380px] object-cover"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#070a10] border border-white/[0.06]">
                <div className="font-mono text-[#10f4a8] mb-1">01. PICK A PROBLEM</div>
                <p className="text-slate-400">
                  Launch solo practice or spin up a 2-seat interview session.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#070a10] border border-white/[0.06]">
                <div className="font-mono text-[#38bdf8] mb-1">02. CODE & VERIFY</div>
                <p className="text-slate-400">
                  Edit in Monaco and inspect per-case results in real time.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#070a10] border border-white/[0.06]">
                <div className="font-mono text-[#f59e0b] mb-1">03. PAIR OVER VIDEO</div>
                <p className="text-slate-400">
                  Discuss tradeoffs face-to-face with integrated HD video & chat.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowDemoModal(false)}
                className="px-4 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/5"
              >
                Close
              </button>
              <SignInButton mode="modal">
                <button className="px-5 py-2 rounded-xl bg-[#10f4a8] text-[#031911] font-bold text-sm hover:bg-[#2ef8b6] transition">
                  Enter Workspace →
                </button>
              </SignInButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HomePage;
