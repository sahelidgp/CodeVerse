import { useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileCode2Icon,
  KeyboardIcon,
  SparklesIcon,
  TerminalIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";
import CodeEditorPanel from "../components/CodeEditorPanel";
import OutputPanel from "../components/OutputPanel";
import { executeCode } from "../lib/oneCompiler";

const STARTER_TEMPLATES = {
  javascript: `// JavaScript (Node.js)
const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim();

console.log(input ? \`Input: \${input}\` : "Hello from CodeVerse!");`,
  python: `# Python 3
import sys

data = sys.stdin.read().strip()
print(f"Input: {data}" if data else "Hello from CodeVerse!")`,
  java: `import java.util.*;

class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLine()) {
            System.out.println("Input: " + sc.nextLine());
        } else {
            System.out.println("Hello from CodeVerse!");
        }
    }
}`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cout << "Hello from CodeVerse!" << "\\n";
    return 0;
}`,
};

const DOWNLOAD_NAMES = {
  javascript: "solution.js",
  python: "solution.py",
  java: "Solution.java",
  cpp: "solution.cpp",
};

function CompilerPage() {
  const [selectedLanguage, setSelectedLanguage] = useState("cpp");
  const [drafts, setDrafts] = useState({
    javascript: "",
    python: "",
    java: "",
    cpp: "",
  });
  const [stdin, setStdin] = useState("");
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [execTimeMs, setExecTimeMs] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const code = drafts[selectedLanguage] ?? "";

  const handleCodeChange = (newCode) => {
    setDrafts((prev) => ({
      ...prev,
      [selectedLanguage]: newCode,
    }));
  };

  const handleLanguageChange = (e) => {
    setSelectedLanguage(e.target.value);
    setOutput(null);
    setExecTimeMs(null);
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput(null);
    setExecTimeMs(null);

    const start = performance.now();
    const result = await executeCode(selectedLanguage, code, stdin);
    const elapsed = Math.round(performance.now() - start);

    setOutput(result);
    setExecTimeMs(elapsed);
    setIsRunning(false);
  };

  const handleLoadTemplate = () => {
    handleCodeChange(STARTER_TEMPLATES[selectedLanguage] || "");
    toast.success("Loaded starter template");
  };

  const handleCopyCode = async () => {
    if (!code.trim()) {
      toast.error("Editor is empty");
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      toast.success("Code copied to clipboard");
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      toast.error("Could not copy code");
    }
  };

  const handleDownloadCode = () => {
    if (!code.trim()) {
      toast.error("Editor is empty");
      return;
    }
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = DOWNLOAD_NAMES[selectedLanguage] || "solution.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen bg-[#07090e] text-[#e6edf7] flex flex-col">
      <Navbar />

      {/* SOLO COMPILER SUB-HEADER */}
      <div className="px-4 sm:px-6 py-3 bg-[#0b1019] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-[#10f4a8]/15 border border-[#10f4a8]/30 flex items-center justify-center">
            <TerminalIcon className="size-4 text-[#10f4a8]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
                Solo Online Compiler
              </h1>
              <span className="hidden sm:inline-flex text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/25">
                OneCompiler Sandbox
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Write, test with custom stdin, and run JS, Python, Java, or C++ freely.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadTemplate}
            className="px-3 py-1.5 rounded-lg bg-[#070a10] hover:bg-white/[0.05] border border-white/[0.08] text-xs font-mono text-slate-300 flex items-center gap-1.5 transition"
            title="Insert starter template"
          >
            <SparklesIcon className="size-3.5 text-[#10f4a8]" />
            <span>Template</span>
          </button>

          <button
            type="button"
            onClick={handleCopyCode}
            className="px-3 py-1.5 rounded-lg bg-[#070a10] hover:bg-white/[0.05] border border-white/[0.08] text-xs font-mono text-slate-300 flex items-center gap-1.5 transition"
            title="Copy code"
          >
            {copiedCode ? (
              <CheckIcon className="size-3.5 text-[#10f4a8]" />
            ) : (
              <CopyIcon className="size-3.5 text-[#38bdf8]" />
            )}
            <span>{copiedCode ? "Copied" : "Copy"}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadCode}
            className="px-3 py-1.5 rounded-lg bg-[#070a10] hover:bg-white/[0.05] border border-white/[0.08] text-xs font-mono text-slate-300 flex items-center gap-1.5 transition"
            title="Download file"
          >
            <DownloadIcon className="size-3.5 text-slate-400" />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </div>

      {/* RESIZABLE WORKSPACE */}
      <div className="flex-1 overflow-hidden">
        <PanelGroup direction="horizontal">
          {/* LEFT: MONACO CODE EDITOR */}
          <Panel defaultSize={64} minSize={35}>
            <CodeEditorPanel
              selectedLanguage={selectedLanguage}
              code={code}
              isRunning={isRunning}
              onLanguageChange={handleLanguageChange}
              onCodeChange={handleCodeChange}
              onRunCode={handleRunCode}
            />
          </Panel>

          <PanelResizeHandle className="w-1.5 bg-[#0d111a] border-x border-white/[0.06] hover:bg-[#10f4a8]/60 transition-colors cursor-col-resize" />

          {/* RIGHT: STDIN INPUT + EXECUTION OUTPUT */}
          <Panel defaultSize={36} minSize={24}>
            <PanelGroup direction="vertical">
              {/* STDIN PANEL */}
              <Panel defaultSize={38} minSize={20}>
                <div className="h-full bg-[#07090e] flex flex-col">
                  <div className="px-4 py-2 bg-[#0d111a] border-b border-white/[0.08] flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10f4a8]">
                      <KeyboardIcon className="size-3.5" />
                      <span>Custom Input (stdin)</span>
                    </div>
                    {stdin && (
                      <button
                        type="button"
                        onClick={() => setStdin("")}
                        className="text-[11px] font-mono text-slate-400 hover:text-white transition"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="flex-1 p-3">
                    <textarea
                      value={stdin}
                      onChange={(e) => setStdin(e.target.value)}
                      placeholder="Enter optional program input (stdin) here..."
                      className="w-full h-full p-3 rounded-lg bg-[#0b1019] border border-white/[0.07] focus:border-[#10f4a8]/50 focus:outline-none font-mono text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 resize-none"
                    />
                  </div>
                </div>
              </Panel>

              <PanelResizeHandle className="h-1.5 bg-[#0d111a] border-y border-white/[0.06] hover:bg-[#10f4a8]/60 transition-colors cursor-row-resize" />

              {/* OUTPUT PANEL */}
              <Panel defaultSize={62} minSize={25}>
                <div className="h-full flex flex-col">
                  <div className="flex-1 min-h-0">
                    <OutputPanel output={output} />
                  </div>
                  {execTimeMs !== null && (
                    <div className="px-4 py-1.5 bg-[#0d111a] border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <FileCode2Icon className="size-3 text-[#38bdf8]" />
                        {DOWNLOAD_NAMES[selectedLanguage]}
                      </span>
                      <span>Executed in {execTimeMs}ms</span>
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

export default CompilerPage;
