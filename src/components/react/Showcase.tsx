import { useState, type KeyboardEvent } from "react";
import clsx from "clsx";

export interface ShowcasePanel {
  id: string;
  label: string;
  caption: string;
  title: string;
  /** Shiki HTML rendered at build time. */
  html: string;
}

interface Props {
  panels: readonly ShowcasePanel[];
  tablist: string;
}

/** Tab switcher over pre-rendered code panels; every panel stays in the HTML. */
export default function Showcase({ panels, tablist }: Props) {
  const [activeId, setActiveId] = useState(panels[0]?.id ?? "");

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const forward = e.key === "ArrowRight" || e.key === "ArrowDown";
    const i = panels.findIndex((p) => p.id === activeId);
    const next = panels[(i + (forward ? 1 : panels.length - 1)) % panels.length];
    if (next) {
      setActiveId(next.id);
      document.getElementById(`showcase-tab-${next.id}`)?.focus();
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <div
        role="tablist"
        aria-label={tablist}
        aria-orientation="vertical"
        onKeyDown={onKeyDown}
        className="flex min-w-0 gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
      >
        {panels.map((p) => {
          const isActive = p.id === activeId;
          return (
            <button
              key={p.id}
              id={`showcase-tab-${p.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`showcase-panel-${p.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveId(p.id)}
              className={clsx(
                "shrink-0 rounded-lg border px-3.5 py-2.5 text-left text-sm transition",
                isActive
                  ? "border-[var(--color-primary)]/50 bg-[var(--color-primary-soft)] text-[var(--color-text)]"
                  : "border-transparent text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]",
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="min-w-0">
        {panels.map((p) => (
          <div
            key={p.id}
            id={`showcase-panel-${p.id}`}
            role="tabpanel"
            aria-labelledby={`showcase-tab-${p.id}`}
            hidden={p.id !== activeId}
          >
            <p className="mb-4 max-w-2xl text-[15px] leading-relaxed text-[var(--color-text-muted)]">{p.caption}</p>
            <div className="code-block panel overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-2">
                <div className="flex items-center gap-2" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </div>
                <span className="mono text-[11px] tracking-wider text-[var(--color-text-muted)]">{p.title}</span>
                <span className="w-10" />
              </div>
              <div dangerouslySetInnerHTML={{ __html: p.html }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
