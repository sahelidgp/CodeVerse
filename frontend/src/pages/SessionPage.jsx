import { useUser } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useEndSession, useJoinSession, useSessionById } from "../hooks/useSessions";
import { PROBLEMS } from "../data/problems";
import { executeCode } from "../lib/oneCompiler";
import Navbar from "../components/Navbar";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { getDifficultyBadgeClass } from "../lib/utils";
import {
  FileTextIcon,
  LayersIcon,
  Loader2Icon,
  LogOutIcon,
  PhoneOffIcon,
  ShieldAlertIcon,
  UsersIcon,
} from "lucide-react";
import CodeEditorPanel from "../components/CodeEditorPanel";
import OutputPanel from "../components/OutputPanel";

import useStreamClient from "../hooks/useStreamClient";
import { StreamCall, StreamVideo } from "@stream-io/video-react-sdk";
import VideoCallUI from "../components/VideoCallUI";

function SessionPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useUser();
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  const { data: sessionData, isLoading: loadingSession, refetch } = useSessionById(id);

  const joinSessionMutation = useJoinSession();
  const endSessionMutation = useEndSession();

  const session = sessionData?.session;
  const isHost = session?.host?.clerkId === user?.id;
  const isParticipant = session?.participant?.clerkId === user?.id;

  const { call, channel, chatClient, isInitializingCall, streamClient } = useStreamClient(
    session,
    loadingSession,
    isHost,
    isParticipant
  );

  const problemData = session?.problem
    ? Object.values(PROBLEMS).find((p) => p.title === session.problem)
    : null;

  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [code, setCode] = useState(problemData?.starterCode?.[selectedLanguage] || "");

  // auto-join session if user is not already a participant and not the host
  useEffect(() => {
    if (!session || !user || loadingSession) return;
    if (isHost || isParticipant) return;

    joinSessionMutation.mutate(id, { onSuccess: refetch });

    // remove the joinSessionMutation, refetch from dependencies to avoid infinite loop
  }, [session, user, loadingSession, isHost, isParticipant, id]);

  // redirect the "participant" when session ends
  useEffect(() => {
    if (!session || loadingSession) return;

    if (session.status === "completed") navigate("/dashboard");
  }, [session, loadingSession, navigate]);

  // update code when problem loads or changes
  useEffect(() => {
    if (problemData?.starterCode?.[selectedLanguage]) {
      setCode(problemData.starterCode[selectedLanguage]);
    }
  }, [problemData, selectedLanguage]);

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setSelectedLanguage(newLang);
    const starterCode = problemData?.starterCode?.[newLang] || "";
    setCode(starterCode);
    setOutput(null);
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput(null);

    const result = await executeCode(selectedLanguage, code);
    setOutput(result);
    setIsRunning(false);
  };

  const handleEndSession = () => {
    if (confirm("Are you sure you want to end this session? All participants will be notified.")) {
      endSessionMutation.mutate(id, { onSuccess: () => navigate("/dashboard") });
    }
  };

  return (
    <div className="h-screen bg-[#07090e] text-[#e6edf7] flex flex-col">
      <Navbar />

      <div className="flex-1 overflow-hidden">
        <PanelGroup direction="horizontal">
          {/* LEFT PANEL - PROBLEM & CODE EDITOR */}
          <Panel defaultSize={52} minSize={30}>
            <PanelGroup direction="vertical">
              {/* PROBLEM DESCRIPTION PANEL */}
              <Panel defaultSize={46} minSize={20}>
                <div className="h-full overflow-y-auto bg-[#090c13]">
                  {/* HEADER SECTION */}
                  <div className="p-5 sm:p-6 bg-[#0d111a] border-b border-white/[0.08]">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        {problemData?.category && (
                          <p className="text-[11px] font-mono uppercase tracking-wider text-[#38bdf8] mb-1">
                            {problemData.category}
                          </p>
                        )}
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                          {session?.problem || "Loading..."}
                        </h1>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-mono text-slate-400">
                          <span>Host: {session?.host?.name || "Loading..."}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1.5 text-[#10f4a8]">
                            <UsersIcon className="size-3.5" />
                            {session?.participant ? 2 : 1}/2 participants
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span
                          className={`px-2.5 py-1 rounded-md text-xs ${getDifficultyBadgeClass(
                            session?.difficulty
                          )}`}
                        >
                          {session?.difficulty
                            ? session.difficulty.slice(0, 1).toUpperCase() +
                              session.difficulty.slice(1)
                            : "Easy"}
                        </span>

                        {isHost && session?.status === "active" && (
                          <button
                            onClick={handleEndSession}
                            disabled={endSessionMutation.isPending}
                            className="px-3 py-1.5 rounded-lg bg-[#fb7185]/15 hover:bg-[#fb7185]/25 border border-[#fb7185]/35 text-[#fb7185] text-xs font-mono font-semibold flex items-center gap-1.5 transition"
                          >
                            {endSessionMutation.isPending ? (
                              <Loader2Icon className="size-3.5 animate-spin" />
                            ) : (
                              <LogOutIcon className="size-3.5" />
                            )}
                            <span>End Session</span>
                          </button>
                        )}

                        {session?.status === "completed" && (
                          <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 text-xs font-mono">
                            Completed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                    {problemData?.description && (
                      <div className="rounded-xl bg-[#0d111a] border border-white/[0.07] p-5">
                        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10f4a8] mb-3">
                          <FileTextIcon className="size-4" />
                          <h2>Description</h2>
                        </div>
                        <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-slate-200/90">
                          <p>{problemData.description.text}</p>
                          {problemData.description.notes?.map((note, idx) => (
                            <p key={idx} className="text-slate-300/80">
                              {note}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    {problemData?.examples && problemData.examples.length > 0 && (
                      <div className="rounded-xl bg-[#0d111a] border border-white/[0.07] p-5">
                        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#38bdf8] mb-4">
                          <LayersIcon className="size-4" />
                          <h2>Examples</h2>
                        </div>

                        <div className="space-y-3.5">
                          {problemData.examples.map((example, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl bg-[#07090e] border border-white/[0.06] p-4 space-y-2"
                            >
                              <span className="inline-block px-2 py-0.5 rounded bg-[#38bdf8]/10 text-[#38bdf8] font-mono text-[11px]">
                                CASE {idx + 1}
                              </span>
                              <div className="font-mono text-xs sm:text-sm space-y-1.5">
                                <div className="flex gap-2">
                                  <span className="text-[#10f4a8] font-semibold min-w-[74px]">
                                    Input:
                                  </span>
                                  <span className="text-slate-200 break-all">{example.input}</span>
                                </div>
                                <div className="flex gap-2">
                                  <span className="text-[#38bdf8] font-semibold min-w-[74px]">
                                    Output:
                                  </span>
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
                      </div>
                    )}

                    {problemData?.constraints && problemData.constraints.length > 0 && (
                      <div className="rounded-xl bg-[#0d111a] border border-white/[0.07] p-5">
                        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#f59e0b] mb-3">
                          <ShieldAlertIcon className="size-4" />
                          <h2>Constraints</h2>
                        </div>
                        <ul className="space-y-2">
                          {problemData.constraints.map((constraint, idx) => (
                            <li
                              key={idx}
                              className="flex items-center gap-2.5 text-xs sm:text-sm font-mono text-slate-300 bg-[#07090e] border border-white/[0.05] rounded-lg px-3 py-2"
                            >
                              <span className="size-1.5 rounded-full bg-[#f59e0b] shrink-0" />
                              <code>{constraint}</code>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </Panel>

              <PanelResizeHandle className="h-1.5 bg-[#0d111a] border-y border-white/[0.06] hover:bg-[#10f4a8]/60 transition-colors cursor-row-resize" />

              <Panel defaultSize={54} minSize={25}>
                <PanelGroup direction="vertical">
                  <Panel defaultSize={70} minSize={30}>
                    <CodeEditorPanel
                      selectedLanguage={selectedLanguage}
                      code={code}
                      isRunning={isRunning}
                      onLanguageChange={handleLanguageChange}
                      onCodeChange={(value) => setCode(value)}
                      onRunCode={handleRunCode}
                    />
                  </Panel>

                  <PanelResizeHandle className="h-1.5 bg-[#0d111a] border-y border-white/[0.06] hover:bg-[#10f4a8]/60 transition-colors cursor-row-resize" />

                  <Panel defaultSize={30} minSize={15}>
                    <OutputPanel output={output} />
                  </Panel>
                </PanelGroup>
              </Panel>
            </PanelGroup>
          </Panel>

          <PanelResizeHandle className="w-1.5 bg-[#0d111a] border-x border-white/[0.06] hover:bg-[#10f4a8]/60 transition-colors cursor-col-resize" />

          {/* RIGHT PANEL - VIDEO CALLS & CHAT */}
          <Panel defaultSize={48} minSize={30}>
            <div className="h-full bg-[#07090e] p-4 overflow-auto">
              {isInitializingCall ? (
                <div className="h-full flex items-center justify-center">
                  <div className="cv-surface rounded-2xl p-8 text-center">
                    <Loader2Icon className="size-10 mx-auto animate-spin text-[#10f4a8] mb-3" />
                    <p className="text-base font-semibold text-white">Connecting to room...</p>
                    <p className="text-xs font-mono text-slate-400 mt-1">
                      Initializing WebRTC media stream
                    </p>
                  </div>
                </div>
              ) : !streamClient || !call ? (
                <div className="h-full flex items-center justify-center">
                  <div className="cv-surface rounded-2xl max-w-md w-full p-8 text-center">
                    <div className="size-16 mx-auto bg-[#fb7185]/10 border border-[#fb7185]/30 rounded-2xl flex items-center justify-center mb-4">
                      <PhoneOffIcon className="size-8 text-[#fb7185]" />
                    </div>
                    <h2 className="text-xl font-bold text-white mb-1">Connection Failed</h2>
                    <p className="text-sm text-slate-400">
                      Unable to connect to the video call right now.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="h-full">
                  <StreamVideo client={streamClient}>
                    <StreamCall call={call}>
                      <VideoCallUI chatClient={chatClient} channel={channel} />
                    </StreamCall>
                  </StreamVideo>
                </div>
              )}
            </div>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}

export default SessionPage;
