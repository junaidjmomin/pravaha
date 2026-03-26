"use client";

const TICKER_ITEMS = [
  "FASTER LEAD RESPONSE",
  "LIVE CALL COACHING",
  "SMART PROPOSALS",
  "BULK OUTREACH",
  "AI ASSISTANTS",
  "PIPELINE ALERTS",
  "ENGAGEMENT TRACKING",
  "UNIFIED WORKSPACE",
];

export function Ticker() {
  return (
    <div className="overflow-hidden border-y-2 border-nb-border bg-nb-primary py-3">
      <div className="flex animate-[ticker_25s_linear_infinite] gap-12 whitespace-nowrap">
        {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
          <span
            key={i}
            className="text-sm font-bold tracking-wide text-white"
          >
            + {item}
          </span>
        ))}
      </div>
    </div>
  );
}
