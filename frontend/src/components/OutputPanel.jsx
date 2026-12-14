import { useState } from "react";
import { KeyboardIcon, TerminalIcon } from "lucide-react";

function OutputPanel({ output, stdin, onStdinChange }) {
  const [activeTab, setActiveTab] = useState("output");
  const errorText = output && !output.success ? output.error || output.output : null;
  const hasStdinSupport = typeof onStdinChange === "function";

  return (
    <div className="h-full bg-[#07090e] flex flex-col">
      <div className="px-4 py-2 bg-[#0d111a] border-b border-white/[0.08] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("output")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono uppercase tracking-wider transition ${
              activeTab === "output" || !hasStdinSupport
                ? "bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/30"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            <TerminalIcon className="size-3.5" />
            <span>Output</span>
          </button>

          {hasStdinSupport && (
            <button
              type="button"
              onClick={() => setActiveTab("stdin")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "stdin"
                  ? "bg-[#10f4a8]/15 text-[#10f4a8] border border-[#10f4a8]/30"
                  : "text-slate-400 hover:text-white border border-transparent"
              }`}
            >
              <KeyboardIcon className="size-3.5" />
              <span>Input (stdin)</span>
              {stdin?.trim() && <span className="size-1.5 rounded-full bg-[#10f4a8]" />}
            </button>
          )}
        </div>

        {output !== null && (
          <span
            className={`text-[11px] font-mono px-2 py-0.5 rounded ${
              output.success
                ? "bg-[#10f4a8]/15 text-[#10f4a8]"
                : "bg-[#fb7185]/15 text-[#fb7185]"
            }`}
          >
            {output.success ? "EXIT 0" : "ERROR"}
          </span>
        )}
      </div>

      {hasStdinSupport && activeTab === "stdin" ? (
        <div className="flex-1 p-3 flex flex-col">
          <textarea
            value={stdin}
            onChange={(e) => onStdinChange(e.target.value)}
            placeholder="Optional standard input (stdin) passed to your program when you click Run Code..."
            className="w-full h-full flex-1 p-3 rounded-lg bg-[#0d111a] border border-white/[0.08] focus:border-[#10f4a8]/50 focus:outline-none font-mono text-xs sm:text-sm text-slate-200 placeholder:text-slate-500 resize-none"
          />
        </div>
      ) : (
        <div className="flex-1 overflow-auto p-4 font-mono text-xs sm:text-sm">
          {output === null ? (
            <p className="text-slate-500">
              Write any code in the editor and click &ldquo;Run Code&rdquo; to see the output
              here...
            </p>
          ) : output.success ? (
            <pre className="text-[#10f4a8] whitespace-pre-wrap leading-relaxed">
              {output.output}
            </pre>
          ) : (
            <div className="space-y-2">
              {output.error && output.output && (
                <pre className="text-slate-300 whitespace-pre-wrap">{output.output}</pre>
              )}
              <pre className="text-[#fb7185] whitespace-pre-wrap leading-relaxed">{errorText}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default OutputPanel;
