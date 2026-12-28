"use client";

const STATS = [
  { value: "3", label: "User roles", sublabel: "buyer, representative and manager" },
  { value: "4", label: "Connected workflows", sublabel: "chat, proposals, calls and email" },
  { value: "PDF", label: "Product knowledge", sublabel: "document-backed retrieval" },
  { value: "Live", label: "Call coaching", sublabel: "webhooks and WebSockets" },
];

export function Stats() {
  return (
    <section className="border-y-2 border-nb-border bg-nb-surface px-4 py-16 md:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
          {STATS.map((stat, i) => (
            <div
              key={i}
              className="text-center"
            >
              <div className="text-4xl font-extrabold text-nb-primary md:text-5xl">
                {stat.value}
              </div>
              <div className="mt-2 text-sm font-bold text-nb-fg">
                {stat.label}
              </div>
              <div className="text-xs text-nb-fg-muted">{stat.sublabel}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
