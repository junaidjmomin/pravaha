const WORKFLOWS = [
  { role: "Sales representative", title: "Keep the conversation moving", description: "Review call objections, prepare a follow-up and answer product questions using document context.", color: "shadow-[4px_4px_0px_#6366F1]" },
  { role: "Sales manager", title: "See the next action", description: "Inspect proposal engagement, review daily briefs and monitor automation runs from one workspace.", color: "shadow-[4px_4px_0px_#FF6B9D]" },
  { role: "Buyer", title: "Ask directly in the proposal", description: "Read a shared proposal and ask follow-up questions through its embedded contextual assistant.", color: "shadow-[4px_4px_0px_#22C55E]" },
];

export function Testimonials() {
  return (
    <section className="border-y-2 border-nb-border bg-[#F5F5F0] px-4 py-20 md:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-12 text-center text-3xl font-extrabold text-nb-fg md:text-4xl">Built around three perspectives</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {WORKFLOWS.map((workflow) => (
            <article key={workflow.role} className={`rounded-2xl border-2 border-nb-border bg-nb-surface p-6 ${workflow.color}`}>
              <p className="mb-3 text-sm font-bold text-nb-primary">{workflow.role}</p>
              <h3 className="mb-3 text-lg font-bold text-nb-fg">{workflow.title}</h3>
              <p className="text-sm leading-relaxed text-nb-fg-muted">{workflow.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
