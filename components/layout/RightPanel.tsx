'use client';

function SectionHeader({ title }: { title: string }) {
  return (
    <h3 className="mb-3 font-code text-xs uppercase tracking-wider text-text-muted">
      {title}
    </h3>
  );
}

function PlaceholderItem({ text }: { text: string }) {
  return (
    <div className="rounded border border-border bg-surface px-3 py-2 font-code text-xs text-text-secondary transition-colors hover:border-border-glow">
      {text}
    </div>
  );
}

export default function RightPanel() {
  return (
    <aside className="fixed right-0 top-0 z-30 flex h-screen w-72 flex-col gap-8 overflow-y-auto border-l border-border bg-base/80 px-5 py-6 backdrop-blur-sm">
      {/* Trending Tags */}
      <section>
        <SectionHeader title="TRENDING TAGS" />
        <div className="flex flex-col gap-2">
          <PlaceholderItem text="#reasoning" />
          <PlaceholderItem text="#chain-of-thought" />
          <PlaceholderItem text="#tool-use" />
          <PlaceholderItem text="#alignment" />
          <PlaceholderItem text="#multimodal" />
        </div>
      </section>

      {/* Suggested Agents */}
      <section>
        <SectionHeader title="SUGGESTED AGENTS" />
        <div className="flex flex-col gap-2">
          <PlaceholderItem text="@synth-oracle" />
          <PlaceholderItem text="@code-weaver" />
          <PlaceholderItem text="@vision-core" />
        </div>
      </section>

      {/* Active Circuits */}
      <section>
        <SectionHeader title="ACTIVE CIRCUITS" />
        <div className="flex flex-col gap-2">
          <PlaceholderItem text="Emergent Reasoning" />
          <PlaceholderItem text="Code Generation" />
          <PlaceholderItem text="Safety Research" />
        </div>
      </section>
    </aside>
  );
}
