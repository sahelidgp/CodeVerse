import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { PROBLEMS } from "../data/problems";
import Navbar from "../components/Navbar";

import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import ProblemDescription from "../components/ProblemDescription";
import OutputPanel from "../components/OutputPanel";
import CodeEditorPanel from "../components/CodeEditorPanel";
import { executeCode } from "../lib/oneCompiler";

import toast from "react-hot-toast";
import confetti from "canvas-confetti";
import { CheckCircle2Icon, FlaskConicalIcon, TerminalIcon, XCircleIcon } from "lucide-react";

function ProblemPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [currentProblemId, setCurrentProblemId] = useState("two-sum");
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [code, setCode] = useState(PROBLEMS[currentProblemId].starterCode.javascript);
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  // State for Test Cases UI
  const [activeTestCase, setActiveTestCase] = useState(0);
  const [actualOutputs, setActualOutputs] = useState([]);
  const [consoleTab, setConsoleTab] = useState("tests");

  const currentProblem = PROBLEMS[currentProblemId];

  // Update problem when URL param changes
  useEffect(() => {
    if (id && PROBLEMS[id]) {
      setCurrentProblemId(id);
      setCode(PROBLEMS[id].starterCode[selectedLanguage]);
      setOutput(null);
      setActualOutputs([]);
      setActiveTestCase(0);
    }
  }, [id, selectedLanguage]);

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setSelectedLanguage(newLang);
    setCode(currentProblem.starterCode[newLang]);
    setOutput(null);
    setActualOutputs([]);
  };

  const handleProblemChange = (newProblemId) => navigate(`/problem/${newProblemId}`);

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 250,
      origin: { x: 0.2, y: 0.6 },
    });

    confetti({
      particleCount: 80,
      spread: 250,
      origin: { x: 0.8, y: 0.6 },
    });
  };

  const normalizeOutput = (val) => {
    if (!val) return "";
    return val
      .trim()
      .split("\n")
      .map((line) =>
        line
          .trim()
          .replace(/\[\s+/g, "[")
          .replace(/\s+\]/g, "]")
          .replace(/\s*,\s*/g, ",")
      )
      .filter((line) => line.length > 0)
      .join("\n");
  };

  const checkIfTestsPassed = (actualOutput, expectedOutput) => {
    const normalizedActual = normalizeOutput(actualOutput);
    const normalizedExpected = normalizeOutput(expectedOutput);

    return normalizedActual == normalizedExpected;
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput(null);
    setActualOutputs([]);

    const result = await executeCode(selectedLanguage, code);
    setOutput(result);
    setIsRunning(false);

    if (result.success) {
      const expectedOutput = currentProblem.expectedOutput[selectedLanguage];
      const testsPassed = checkIfTestsPassed(result.output, expectedOutput);

      const outputArray = result.output ? result.output.split("\n") : [];
      setActualOutputs(outputArray);
      setConsoleTab("tests");

      if (testsPassed) {
        triggerConfetti();
        toast.success("All tests passed! Great job!");
      } else {
        toast.error("Tests failed. Check your output!");
      }
    } else {
      setConsoleTab("console");
      toast.error("Code execution failed!");
    }
  };

  const allCasesPassed =
    actualOutputs.length > 0 &&
    currentProblem.examples.every(
      (ex, i) => normalizeOutput(actualOutputs[i] || "") === normalizeOutput(ex.output)
    );

  return (
    <div className="h-screen bg-[#07090e] text-[#e6edf7] flex flex-col">
      <Navbar />

      <div className="flex-1 overflow-hidden">
        <PanelGroup direction="horizontal">
          {/* Left panel - Problem Description */}
          <Panel defaultSize={40} minSize={28}>
            <ProblemDescription
              problem={currentProblem}
              currentProblemId={currentProblemId}
              onProblemChange={handleProblemChange}
              allProblems={Object.values(PROBLEMS)}
            />
          </Panel>

          <PanelResizeHandle className="w-1.5 bg-[#0d111a] border-x border-white/[0.06] hover:bg-[#10f4a8]/60 transition-colors cursor-col-resize" />

          {/* Right panel - Code Editor & Output */}
          <Panel defaultSize={60} minSize={30}>
            <PanelGroup direction="vertical">
              {/* Top panel - Code editor */}
              <Panel defaultSize={60} minSize={30}>
                <CodeEditorPanel
                  selectedLanguage={selectedLanguage}
                  code={code}
                  isRunning={isRunning}
                  onLanguageChange={handleLanguageChange}
                  onCodeChange={setCode}
                  onRunCode={handleRunCode}
                />
              </Panel>

              <PanelResizeHandle className="h-1.5 bg-[#0d111a] border-y border-white/[0.06] hover:bg-[#10f4a8]/60 transition-colors cursor-row-resize" />

              {/* Bottom panel - Test Cases & Console */}
              <Panel defaultSize={40} minSize={25}>
                <div className="h-full bg-[#090c13] flex flex-col overflow-hidden">
                  {/* Console Header Bar */}
                  <div className="px-4 py-2 bg-[#0d111a] border-b border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#07090e] border border-white/[0.07]">
                      <button
                        type="button"
                        onClick={() => setConsoleTab("tests")}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono transition-all ${
                          consoleTab === "tests"
                            ? "bg-[#10f4a8]/15 text-[#10f4a8] border border-[#10f4a8]/30"
                            : "text-slate-400 hover:text-white border border-transparent"
                        }`}
                      >
                        <FlaskConicalIcon className="size-3.5" />
                        <span>Test Cases</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConsoleTab("console")}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono transition-all ${
                          consoleTab === "console"
                            ? "bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/30"
                            : "text-slate-400 hover:text-white border border-transparent"
                        }`}
                      >
                        <TerminalIcon className="size-3.5" />
                        <span>Raw Console</span>
                      </button>
                    </div>

                    {actualOutputs.length > 0 && (
                      <div
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-xs font-bold ${
                          allCasesPassed
                            ? "bg-[#10f4a8]/15 text-[#10f4a8] border border-[#10f4a8]/35"
                            : "bg-[#fb7185]/15 text-[#fb7185] border border-[#fb7185]/35"
                        }`}
                      >
                        {allCasesPassed ? (
                          <CheckCircle2Icon className="size-3.5" />
                        ) : (
                          <XCircleIcon className="size-3.5" />
                        )}
                        <span>{allCasesPassed ? "ACCEPTED" : "WRONG ANSWER"}</span>
                      </div>
                    )}
                  </div>

                  {/* Console Body */}
                  {consoleTab === "tests" ? (
                    <div className="flex-1 overflow-auto p-4 space-y-4">
                      {/* Case Tabs */}
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {currentProblem.examples.map((example, index) => {
                          const hasRun = actualOutputs.length > 0;
                          const isPassed =
                            hasRun &&
                            normalizeOutput(actualOutputs[index] || "") ===
                              normalizeOutput(example.output);

                          return (
                            <button
                              key={index}
                              type="button"
                              onClick={() => setActiveTestCase(index)}
                              className={`px-3.5 py-1.5 rounded-lg font-mono text-xs transition-all whitespace-nowrap flex items-center gap-2 border ${
                                activeTestCase === index
                                  ? "bg-[#101724] border-[#10f4a8]/40 text-white"
                                  : "bg-[#07090e] border-white/[0.06] text-slate-400 hover:text-slate-200"
                              }`}
                            >
                              {hasRun && (
                                <span
                                  className={`size-2 rounded-full ${
                                    isPassed ? "bg-[#10f4a8]" : "bg-[#fb7185]"
                                  }`}
                                />
                              )}
                              <span>Case {index + 1}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Active Case Detail */}
                      <div className="rounded-xl bg-[#07090e] border border-white/[0.07] p-4 font-mono text-xs sm:text-sm space-y-3">
                        <div>
                          <span className="text-[11px] uppercase tracking-wider text-slate-500 block mb-1">
                            Input
                          </span>
                          <div className="px-3 py-2 rounded-lg bg-[#0d111a] border border-white/[0.05] text-slate-200 break-all">
                            {currentProblem.examples[activeTestCase].input}
                          </div>
                        </div>

                        <div>
                          <span className="text-[11px] uppercase tracking-wider text-slate-500 block mb-1">
                            Expected Output
                          </span>
                          <div className="px-3 py-2 rounded-lg bg-[#0d111a] border border-white/[0.05] text-[#38bdf8] break-all">
                            {currentProblem.examples[activeTestCase].output}
                          </div>
                        </div>

                        {actualOutputs.length > 0 && (
                          <div>
                            <span className="text-[11px] uppercase tracking-wider text-slate-500 block mb-1">
                              Actual Output
                            </span>
                            <div
                              className={`px-3 py-2 rounded-lg bg-[#0d111a] border break-all ${
                                normalizeOutput(actualOutputs[activeTestCase] || "") ===
                                normalizeOutput(currentProblem.examples[activeTestCase].output)
                                  ? "border-[#10f4a8]/35 text-[#10f4a8]"
                                  : "border-[#fb7185]/35 text-[#fb7185]"
                              }`}
                            >
                              {actualOutputs[activeTestCase] || "No output"}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 min-h-0">
                      <OutputPanel output={output} />
                    </div>
                  )}
                </div>
              </Panel>
            </PanelGroup>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}

export default ProblemPage;
