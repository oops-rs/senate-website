import { useState, type KeyboardEvent } from "react";
import clsx from "clsx";

export interface InstallOption {
  id: string;
  label: string;
  hint: string;
  command: string;
}

interface Props {
  options: readonly InstallOption[];
  labels: { tablist: string; copy: string; copied: string };
  size?: "md" | "lg";
}

export default function InstallTabs({ options, labels, size = "lg" }: Props) {
  const [activeId, setActiveId] = useState<string>(options[0]?.id ?? "");
  const [copied, setCopied] = useState(false);
  const active = options.find((o) => o.id === activeId) ?? options[0];
  const large = size === "lg";

  const handleCopy = async () => {
    if (!active) return;
    try {
      await navigator.clipboard.writeText(active.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable — the command stays selectable
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = options.findIndex((o) => o.id === active?.id);
    const next = options[(i + (e.key === "ArrowRight" ? 1 : options.length - 1)) % options.length];
    if (next) {
      setActiveId(next.id);
      setCopied(false);
      document.getElementById(`install-tab-${size}-${next.id}`)?.focus();
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div
        role="tablist"
        aria-label={labels.tablist}
        onKeyDown={onKeyDown}
        className="flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-ink)] p-0.5 sm:rounded-full"
      >
        {options.map((option) => {
          const isActive = option.id === active?.id;
          return (
            <button
              key={option.id}
              id={`install-tab-${size}-${option.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`install-panel-${size}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => {
                setActiveId(option.id);
                setCopied(false);
              }}
              className={clsx(
                "rounded-full px-3 py-1.5 text-xs transition sm:px-3.5",
                isActive
                  ? "bg-[var(--color-surface-raised)] text-[var(--color-text)] shadow-[inset_0_0_0_1px_var(--color-border-strong)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]",
              )}
            >
              <span className="font-medium">{option.label}</span>
              <span className="mono ml-1.5 hidden text-[10px] text-[var(--color-text-faint)] sm:inline">
                {option.hint}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id={`install-panel-${size}`}
        role="tabpanel"
        aria-labelledby={active ? `install-tab-${size}-${active.id}` : undefined}
        className={clsx(
          "group flex w-full max-w-2xl items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-glow)] transition hover:border-[var(--color-border-strong)]",
          large ? "px-4 py-3.5 sm:px-5" : "px-4 py-3",
        )}
      >
        <span aria-hidden="true" className="mono select-none text-[var(--color-primary)]">
          {active?.id === "windows" ? ">" : "$"}
        </span>
        <code
          className={clsx(
            "mono min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-left text-[var(--color-text)]",
            large ? "text-sm sm:text-[15px]" : "text-sm",
          )}
        >
          {active?.command}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={labels.copy}
          title={labels.copy}
          className={clsx(
            "flex shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] transition hover:border-[var(--color-primary)]",
            large ? "h-9 w-9" : "h-8 w-8",
            copied ? "text-[var(--color-success)]" : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]",
          )}
        >
          {copied ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          )}
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? labels.copied : ""}
        </span>
      </div>
    </div>
  );
}
