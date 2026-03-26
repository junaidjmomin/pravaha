"use client";

const STATS = [
  { value: "3x", label: "Faster deal cycles", sublabel: "on average" },
  { value: "47%", label: "More meetings booked", sublabel: "with AI outreach" },
  { value: "2.5h", label: "Saved per rep daily", sublabel: "on admin tasks" },
  { value: "89%", label: "Proposal open rate", sublabel: "industry-leading" },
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
