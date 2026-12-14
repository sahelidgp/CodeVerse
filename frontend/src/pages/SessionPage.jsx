import { useUser } from "@clerk/clerk-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  useEndSession,
  useJoinSession,
  useSessionById,
  useUpdateSessionQuestion,
} from "../hooks/useSessions";
import { PROBLEMS } from "../data/problems";
import { executeCode } from "../lib/oneCompiler";
import Navbar from "../components/Navbar";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { getDifficultyBadgeClass } from "../lib/utils";
import {
  CheckIcon,
  CopyIcon,
  Edit3Icon,
  FileTextIcon,
  LayersIcon,
  Loader2Icon,
  LogOutIcon,
  MessageSquarePlusIcon,
  PhoneOffIcon,
  RadioIcon,
  SendIcon,
  ShieldAlertIcon,
  UsersIcon,
} from "lucide-react";
import CodeEditorPanel from "../components/CodeEditorPanel";
import OutputPanel from "../components/OutputPanel";
import toast from "react-hot-toast";

import useStreamClient from "../hooks/useStreamClient";
import { StreamCall, StreamVideo } from "@stream-io/video-react-sdk";
import VideoCallUI from "../components/VideoCallUI";
import { io } from "socket.io-client";

const apiUrl = import.meta.env.VITE_API_URL || "";
const SOCKET_URL = apiUrl.startsWith("http")
  ? new URL(apiUrl).origin
  : typeof window !== "undefined"
    ? window.location.origin
    : "";

function SessionPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useUser();
  const [output, setOutput] = useState(null);
  const [stdin, setStdin] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);

  const { data: sessionData, isLoading: loadingSession, refetch } = useSessionById(id);

  const joinSessionMutation = useJoinSession();
  const endSessionMutation = useEndSession();
  const updateQuestionMutation = useUpdateSessionQuestion();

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
  const [code, setCode] = useState("");
  const socketRef = useRef(null);
  const latestCodeRef = useRef("");
  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;

  // Live custom question composer state (for interviewer)
  const [questionTitle, setQuestionTitle] = useState("");
  const [questionPrompt, setQuestionPrompt] = useState("");
  const [questionDifficulty, setQuestionDifficulty] = useState("medium");
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const hasInitializedComposer = useRef(false);
  const lastSeenQuestionTime = useRef(null);
  const leftTopPanelRef = useRef(null);
  const promptInputRef = useRef(null);

  // auto-join session if user is not already a participant and not the host
  useEffect(() => {
    if (!session || !user || loadingSession) return;
    if (isHost || isParticipant) return;

    joinSessionMutation.mutate(id, { onSuccess: refetch });

    // remove the joinSessionMutation, refetch from dependencies to avoid infinite loop
  }, [session, user, loadingSession, isHost, isParticipant, id]);

  // connect real-time Socket.IO room for collaborative code, language, output & question sync
  useEffect(() => {
    if (!id || !user?.id || !SOCKET_URL) return;

    const socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setIsSocketConnected(true);
      socket.emit("join-session", { sessionId: id, userId: user.id });
    });

    socket.on("room-presence", ({ onlineCount: count }) => {
      if (typeof count === "number") {
        setOnlineCount(Math.max(1, count));
      }
    });

    socket.on("disconnect", () => {
      setIsSocketConnected(false);
    });

    socket.on("session-state", (state) => {
      if (typeof state?.code === "string" && state.code !== latestCodeRef.current) {
        latestCodeRef.current = state.code;
        setCode(state.code);
      }
      if (state?.language) {
        setSelectedLanguage(state.language);
      }
      if (typeof state?.stdin === "string") {
        setStdin(state.stdin);
      }
      if (state?.output !== undefined && state?.output !== null) {
        setOutput(state.output);
      }
    });

    socket.on("code-update", ({ code: incomingCode, senderId }) => {
      if (senderId === user.id || typeof incomingCode !== "string") return;
      if (incomingCode === latestCodeRef.current) return;
      latestCodeRef.current = incomingCode;
      setCode(incomingCode);
    });

    socket.on("language-update", ({ language, senderId }) => {
      if (senderId === user.id || !language) return;
      setSelectedLanguage(language);
      setOutput(null);
    });

    socket.on("stdin-update", ({ stdin: incomingStdin, senderId }) => {
      if (senderId === user.id || typeof incomingStdin !== "string") return;
      setStdin(incomingStdin);
    });

    socket.on("output-update", ({ output: incomingOutput, senderId }) => {
      if (senderId === user.id) return;
      setOutput(incomingOutput ?? null);
    });

    socket.on("question-refresh", () => {
      refetchRef.current?.();
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsSocketConnected(false);
    };
  }, [id, user?.id]);

  // redirect the "participant" when session ends
  useEffect(() => {
    if (!session || loadingSession) return;

    if (session.status === "completed") navigate("/dashboard");
  }, [session, loadingSession, navigate]);

  // sync composer state once on load & notify interviewee when interviewer pushes a new question
  useEffect(() => {
    if (!session) return;

    const updatedAt = session.customQuestion?.updatedAt || null;

    if (isHost && !hasInitializedComposer.current) {
      hasInitializedComposer.current = true;
      if (!session.customQuestion?.prompt && !problemData) {
        setIsComposerOpen(true);
      }
      if (session.customQuestion?.prompt) {
        setQuestionTitle(session.customQuestion.title || "");
        setQuestionPrompt(session.customQuestion.prompt || "");
        setQuestionDifficulty(session.difficulty || "medium");
      }
    } else if (
      !isHost &&
      updatedAt &&
      lastSeenQuestionTime.current !== null &&
      lastSeenQuestionTime.current !== updatedAt
    ) {
      toast.success("Interviewer posted a new question!");
    }

    lastSeenQuestionTime.current = updatedAt;
  }, [session, isHost, problemData]);

  const handleCodeChange = (newCode) => {
    if (newCode === latestCodeRef.current) return;
    latestCodeRef.current = newCode;
    setCode(newCode);
    socketRef.current?.emit("code-change", {
      sessionId: id,
      code: newCode,
      senderId: user?.id,
    });
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setSelectedLanguage(newLang);
    setOutput(null);
    socketRef.current?.emit("language-change", {
      sessionId: id,
      language: newLang,
      senderId: user?.id,
    });
    socketRef.current?.emit("output-change", {
      sessionId: id,
      output: null,
      senderId: user?.id,
    });
  };

  const handleStdinChange = (newStdin) => {
    setStdin(newStdin);
    socketRef.current?.emit("stdin-change", {
      sessionId: id,
      stdin: newStdin,
      senderId: user?.id,
    });
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput(null);

    const result = await executeCode(selectedLanguage, code, stdin);
    setOutput(result);
    setIsRunning(false);
    socketRef.current?.emit("output-change", {
      sessionId: id,
      output: result,
      senderId: user?.id,
    });
  };

  const handleSubmitQuestion = (e) => {
    e?.preventDefault();
    if (!questionPrompt.trim()) {
      toast.error("Please enter a question before submitting.");
      return;
    }

    updateQuestionMutation.mutate(
      {
        id,
        title: questionTitle.trim(),
        prompt: questionPrompt.trim(),
        difficulty: questionDifficulty,
      },
      {
        onSuccess: () => {
          setIsComposerOpen(false);
          socketRef.current?.emit("question-updated", { sessionId: id });
        },
      }
    );
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      toast.success("Room link copied! Share it with the interviewee.");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("Could not copy link automatically.");
    }
  };

  const handleEndSession = () => {
    if (confirm("Are you sure you want to end this session? All participants will be notified.")) {
      endSessionMutation.mutate(id, { onSuccess: () => navigate("/dashboard") });
    }
  };

  const openEditorForNewQuestion = () => {
    setQuestionTitle(session?.customQuestion?.title || "");
    setQuestionPrompt(session?.customQuestion?.prompt || "");
    setQuestionDifficulty(session?.difficulty || "medium");
    setIsComposerOpen(true);
    requestAnimationFrame(() => {
      leftTopPanelRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      promptInputRef.current?.focus();
    });
  };

  const handleClearComposer = () => {
    setQuestionTitle("");
    setQuestionPrompt("");
    promptInputRef.current?.focus();
  };

  const hasCustomQuestion = Boolean(session?.customQuestion?.prompt);

  return (
    <div className="h-screen bg-[#07090e] text-[#e6edf7] flex flex-col">
      <Navbar />

      <div className="flex-1 overflow-hidden">
        <PanelGroup direction="horizontal">
          {/* LEFT PANEL - LIVE QUESTION / PROBLEM & ONECOMPILER IDE */}
          <Panel defaultSize={52} minSize={30}>
            <PanelGroup direction="vertical">
              {/* QUESTION & PROMPT PANEL */}
              <Panel defaultSize={46} minSize={20}>
                <div ref={leftTopPanelRef} className="h-full overflow-y-auto bg-[#090c13]">
                  {/* HEADER SECTION */}
                  <div className="p-5 sm:p-6 bg-[#0d111a] border-b border-white/[0.08]">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-mono uppercase tracking-wider text-[#38bdf8] mb-1">
                          {problemData?.category ||
                            (hasCustomQuestion
                              ? "Live Interview Prompt"
                              : "Open Interview Room • OneCompiler Ready")}
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                          {session?.problem || "Loading..."}
                        </h1>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-mono text-slate-400">
                          <span>Interviewer: {session?.host?.name || "Loading..."}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1.5 text-[#10f4a8]">
                            <UsersIcon className="size-3.5" />
                            {onlineCount}/2 online
                          </span>
                          <span>•</span>
                          <span
                            className={`inline-flex items-center gap-1.5 ${
                              isSocketConnected ? "text-[#10f4a8]" : "text-slate-500"
                            }`}
                          >
                            <span
                              className={`size-1.5 rounded-full ${
                                isSocketConnected ? "bg-[#10f4a8] animate-pulse" : "bg-slate-500"
                              }`}
                            />
                            {isSocketConnected ? "Code Sync Live" : "Connecting Sync..."}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-md text-xs ${getDifficultyBadgeClass(
                            session?.difficulty
                          )}`}
                        >
                          {session?.difficulty
                            ? session.difficulty.slice(0, 1).toUpperCase() +
                              session.difficulty.slice(1)
                            : "Medium"}
                        </span>

                        <button
                          type="button"
                          onClick={handleCopyLink}
                          className="px-3 py-1.5 rounded-lg bg-[#07090e] hover:bg-white/[0.06] border border-white/[0.1] text-slate-200 text-xs font-mono flex items-center gap-1.5 transition"
                        >
                          {copiedLink ? (
                            <CheckIcon className="size-3.5 text-[#10f4a8]" />
                          ) : (
                            <CopyIcon className="size-3.5 text-[#38bdf8]" />
                          )}
                          <span>{copiedLink ? "Copied" : "Invite Link"}</span>
                        </button>

                        {isHost && session?.status === "active" && !isComposerOpen && (
                          <button
                            type="button"
                            onClick={openEditorForNewQuestion}
                            className="px-3 py-1.5 rounded-lg bg-[#10f4a8]/15 hover:bg-[#10f4a8]/25 border border-[#10f4a8]/35 text-[#10f4a8] text-xs font-mono font-semibold flex items-center gap-1.5 transition"
                          >
                            <Edit3Icon className="size-3.5" />
                            <span>{hasCustomQuestion ? "Edit / New Question" : "Post Question"}</span>
                          </button>
                        )}

                        {isHost && session?.status === "active" && (
                          <button
                            type="button"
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
                    {/* INTERVIEWER QUESTION INPUT FORM */}
                    {isHost && session?.status === "active" && isComposerOpen && (
                      <form
                        onSubmit={handleSubmitQuestion}
                        className="rounded-xl bg-[#0d111a] border border-[#10f4a8]/40 p-5 space-y-4 shadow-[0_0_30px_rgba(16,244,168,0.08)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10f4a8]">
                            <MessageSquarePlusIcon className="size-4" />
                            <span>Push Question to Interviewee Screen</span>
                          </div>
                          <div className="flex items-center gap-3">
                            {(questionTitle || questionPrompt) && (
                              <button
                                type="button"
                                onClick={handleClearComposer}
                                className="text-xs font-mono text-slate-400 hover:text-[#fb7185] transition"
                              >
                                Clear
                              </button>
                            )}
                            {hasCustomQuestion && (
                              <button
                                type="button"
                                onClick={() => setIsComposerOpen(false)}
                                className="text-xs font-mono text-slate-400 hover:text-white transition"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              value={questionTitle}
                              onChange={(e) => setQuestionTitle(e.target.value)}
                              placeholder="Question title (optional, e.g. Merge Intervals)"
                              className="w-full px-3.5 py-2 rounded-xl bg-[#07090e] border border-white/[0.1] focus:border-[#10f4a8]/60 focus:outline-none text-sm text-white placeholder:text-slate-500"
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#07090e] border border-white/[0.1]">
                            {["easy", "medium", "hard"].map((diff) => (
                              <button
                                key={diff}
                                type="button"
                                onClick={() => setQuestionDifficulty(diff)}
                                className={`py-1 rounded-lg text-[11px] font-mono capitalize transition ${
                                  questionDifficulty === diff
                                    ? "bg-[#10f4a8] text-[#031911] font-bold"
                                    : "text-slate-400 hover:text-white"
                                }`}
                              >
                                {diff}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <textarea
                            ref={promptInputRef}
                            rows={5}
                            value={questionPrompt}
                            onChange={(e) => setQuestionPrompt(e.target.value)}
                            onKeyDown={(e) => {
                              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                                handleSubmitQuestion(e);
                              }
                            }}
                            placeholder="Enter any coding question, sample input/output, or constraints here. On submit, it appears live on the interviewee's screen..."
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#07090e] border border-white/[0.1] focus:border-[#10f4a8]/60 focus:outline-none text-sm text-slate-100 placeholder:text-slate-500 resize-y font-sans leading-relaxed"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="text-[11px] font-mono text-slate-500">
                            Tip: Press Ctrl + Enter to submit immediately
                          </span>
                          <button
                            type="submit"
                            disabled={updateQuestionMutation.isPending || !questionPrompt.trim()}
                            className="px-4 py-2 rounded-xl bg-[#10f4a8] hover:bg-[#2ef8b6] disabled:opacity-45 text-[#031911] font-bold text-xs sm:text-sm flex items-center gap-2 transition"
                          >
                            {updateQuestionMutation.isPending ? (
                              <Loader2Icon className="size-4 animate-spin" />
                            ) : (
                              <SendIcon className="size-3.5" />
                            )}
                            <span>
                              {updateQuestionMutation.isPending
                                ? "Submitting..."
                                : "Submit Question"}
                            </span>
                          </button>
                        </div>
                      </form>
                    )}

                    {/* LIVE SUBMITTED QUESTION DISPLAY (FOR BOTH INTERVIEWEE & INTERVIEWER) */}
                    {hasCustomQuestion && (
                      <div className="rounded-xl bg-[#0d111a] border border-[#10f4a8]/30 p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#10f4a8]/10 border border-[#10f4a8]/25 text-[11px] font-mono text-[#10f4a8]">
                            <RadioIcon className="size-3 animate-pulse" />
                            <span>LIVE QUESTION FROM INTERVIEWER</span>
                          </div>
                          {session?.customQuestion?.updatedAt && (
                            <span className="text-[11px] font-mono text-slate-500">
                              Updated{" "}
                              {new Date(session.customQuestion.updatedAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          )}
                        </div>

                        {session.customQuestion.title && (
                          <h2 className="text-xl font-bold text-white">
                            {session.customQuestion.title}
                          </h2>
                        )}

                        <div className="rounded-xl bg-[#07090e] border border-white/[0.06] p-4 text-sm sm:text-[15px] text-slate-100 whitespace-pre-wrap leading-relaxed">
                          {session.customQuestion.prompt}
                        </div>
                      </div>
                    )}

                    {/* WAITING STATE FOR INTERVIEWEE WHEN NO PRESET OR CUSTOM QUESTION YET */}
                    {!hasCustomQuestion && !problemData && !isHost && (
                      <div className="rounded-xl bg-[#0d111a] border border-dashed border-white/[0.12] p-6 text-center space-y-2">
                        <RadioIcon className="size-6 text-[#38bdf8] mx-auto animate-pulse" />
                        <h2 className="text-base font-bold text-white">
                          Waiting for Interviewer Question
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                          As soon as your interviewer submits a question, it will appear right here
                          on your screen. The OneCompiler editor below is already active.
                        </p>
                      </div>
                    )}

                    {/* PRESET PROBLEM DETAILS (IF ROOM USES A PRESET PROBLEM) */}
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
                      onCodeChange={handleCodeChange}
                      onRunCode={handleRunCode}
                    />
                  </Panel>

                  <PanelResizeHandle className="h-1.5 bg-[#0d111a] border-y border-white/[0.06] hover:bg-[#10f4a8]/60 transition-colors cursor-row-resize" />

                  <Panel defaultSize={30} minSize={15}>
                    <OutputPanel
                      output={output}
                      stdin={stdin}
                      onStdinChange={handleStdinChange}
                    />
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
