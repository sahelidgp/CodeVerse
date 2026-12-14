function BrandLogo({ size = "md", showTagline = true }) {
  const iconSize = size === "sm" ? "size-9" : "size-10";

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${iconSize} relative rounded-xl bg-[#0d141f] border border-[#10f4a8]/35 flex items-center justify-center shadow-[0_0_24px_rgba(16,244,168,0.18)] group-hover:border-[#10f4a8]/70 group-hover:shadow-[0_0_28px_rgba(16,244,168,0.3)] transition-all duration-300`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="size-6"
          aria-hidden="true"
        >
          <path
            d="M12.5 11L6 18L12.5 25"
            stroke="#10F4A8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M23.5 11L30 18L23.5 25"
            stroke="#38BDF8"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20.5 8.5L15.5 27.5"
            stroke="#E6EDF7"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="18" cy="18" r="2.2" fill="#10F4A8" />
        </svg>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-lg tracking-tight text-[#f8fafc]">
            Code<span className="text-[#10f4a8]">Verse</span>
          </span>
          <span className="hidden sm:inline-flex text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded bg-[#10f4a8]/10 text-[#10f4a8] border border-[#10f4a8]/20">
            OS
          </span>
        </div>
        {showTagline && (
          <span className="text-[11px] font-mono text-slate-400 tracking-wide -mt-0.5">
            sync.compile.ship
          </span>
        )}
      </div>
    </div>
  );
}

export default BrandLogo;
