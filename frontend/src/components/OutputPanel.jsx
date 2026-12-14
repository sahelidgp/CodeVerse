import { TerminalIcon } from "lucide-react";

function OutputPanel({ output }) {
  const errorText = output && !output.success ? output.error || output.output : null;

  return (
    <div className="h-full bg-[#07090e] flex flex-col">
      <div className="px-4 py-2 bg-[#0d111a] border-b border-white/[0.08] flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-300">
          <TerminalIcon className="size-3.5 text-[#38bdf8]" />
          <span>Console Output</span>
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

      <div className="flex-1 overflow-auto p-4 font-mono text-xs sm:text-sm">
        {output === null ? (
          <p className="text-slate-500">
            Click &ldquo;Run Code&rdquo; to execute your solution and inspect stdout...
          </p>
        ) : output.success ? (
          <pre className="text-[#10f4a8] whitespace-pre-wrap leading-relaxed">{output.output}</pre>
        ) : (
          <div className="space-y-2">
            {output.error && output.output && (
              <pre className="text-slate-300 whitespace-pre-wrap">{output.output}</pre>
            )}
            <pre className="text-[#fb7185] whitespace-pre-wrap leading-relaxed">{errorText}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default OutputPanel;
