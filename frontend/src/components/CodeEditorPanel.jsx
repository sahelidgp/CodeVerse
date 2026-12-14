import { useState } from "react";
import Editor from "@monaco-editor/react";
import { EraserIcon, Loader2Icon, PlayIcon } from "lucide-react";
import { LANGUAGE_CONFIG } from "../data/problems";

const FILE_NAMES = {
  javascript: "solution.js",
  python: "solution.py",
  java: "Solution.java",
  cpp: "solution.cpp",
};

function CodeEditorPanel({
  selectedLanguage,
  code,
  isRunning,
  onLanguageChange,
  onCodeChange,
  onRunCode,
}) {
  const [fontSize, setFontSize] = useState(15);

  return (
    <div className="h-full bg-[#090c13] flex flex-col">
      {/* IDE TAB & TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#0d111a] border-b border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Active File Tab */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#07090e] border border-white/[0.08] text-xs font-mono text-slate-200">
            <img
              src={LANGUAGE_CONFIG[selectedLanguage].icon}
              alt={LANGUAGE_CONFIG[selectedLanguage].name}
              className="size-4 object-contain"
            />
            <span>{FILE_NAMES[selectedLanguage] || "solution.txt"}</span>
          </div>

          {/* Language Pill Switcher */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#07090e] border border-white/[0.07]">
            {Object.entries(LANGUAGE_CONFIG).map(([key, lang]) => {
              const active = selectedLanguage === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onLanguageChange({ target: { value: key } })}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono transition-all ${
                    active
                      ? "bg-[#10f4a8]/15 text-[#10f4a8] border border-[#10f4a8]/35"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  <img src={lang.icon} alt={lang.name} className="size-3.5 object-contain" />
                  <span className="hidden md:inline">{lang.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Clear Editor */}
          {code && (
            <button
              type="button"
              onClick={() => onCodeChange("")}
              className="px-2.5 py-1.5 rounded-lg bg-[#07090e] border border-white/[0.07] hover:border-white/20 text-xs font-mono text-slate-400 hover:text-slate-200 transition flex items-center gap-1.5"
              title="Clear editor"
            >
              <EraserIcon className="size-3.5" />
              <span className="hidden lg:inline">Clear</span>
            </button>
          )}

          {/* Font size control */}
          <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg bg-[#07090e] border border-white/[0.07] text-[11px] font-mono text-slate-400">
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.max(12, s - 1))}
              className="px-1.5 hover:text-white"
              title="Decrease font size"
            >
              A-
            </button>
            <span className="text-slate-500">{fontSize}px</span>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.min(22, s + 1))}
              className="px-1.5 hover:text-white"
              title="Increase font size"
            >
              A+
            </button>
          </div>

          {/* Run Code CTA */}
          <button
            type="button"
            disabled={isRunning}
            onClick={onRunCode}
            className="px-4 py-1.5 rounded-lg bg-[#10f4a8] hover:bg-[#2ef8b6] disabled:opacity-50 text-[#031911] font-bold text-xs sm:text-sm shadow-[0_0_20px_rgba(16,244,168,0.22)] transition-all flex items-center gap-2"
          >
            {isRunning ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                <span>Running...</span>
              </>
            ) : (
              <>
                <PlayIcon className="size-3.5 fill-current" />
                <span>Run Code</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* MONACO EDITOR */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          path={FILE_NAMES[selectedLanguage] || selectedLanguage}
          language={LANGUAGE_CONFIG[selectedLanguage].monacoLang}
          value={code}
          onChange={(value) => onCodeChange(value ?? "")}
          theme="vs-dark"
          options={{
            fontSize,
            fontFamily: "JetBrains Mono, monospace",
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            minimap: { enabled: false },
            padding: { top: 14, bottom: 14 },
          }}
        />
      </div>
    </div>
  );
}

export default CodeEditorPanel;
