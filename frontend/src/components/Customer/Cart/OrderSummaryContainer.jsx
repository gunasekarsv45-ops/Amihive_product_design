export default function OrderSummaryContainer({ children }) {
  return (
    <div
      className="relative bg-white rounded-[20px] p-6 shadow-[0_4px_20px_rgba(18,59,58,0.06)] border border-[#123B3A]/[0.08] overflow-hidden"
    >
      {/* Decorative Tag / Bezel Arc & Tag Hole Dot (Top-Right) */}
      <div
        className="absolute top-0 right-0 pointer-events-none w-[140px] h-[140px] opacity-35 text-[#C7A66A]"
      >
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
          {/* Dashed quarter-circle arc */}
          <path
            d="M 0 0 A 100 100 0 0 1 100 100"
            stroke="currentColor"
            strokeDasharray="3 3"
            strokeWidth="1.5"
          />
          {/* Tag punched hole / indicator dot */}
          <circle cx="88" cy="12" r="4.5" fill="currentColor" />
        </svg>
      </div>

      {/* Card content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
