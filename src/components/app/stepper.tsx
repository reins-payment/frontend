"use client";

import { cn } from "@/lib/utils";
import type { StepStatus } from "./step-card";

export interface StepperItem {
  id: number;
  label: string;
  status: StepStatus;
}

interface StepperProps {
  items: StepperItem[];
  onSelect?: (id: number) => void;
}

/**
 * Sticky horizontal stepper bar shown above the step cards in /app.
 * Active step is highlighted; done steps are clickable (revisit); upcoming/locked
 * are disabled. The connector line between steps fills accent color up to the
 * furthest completed step.
 */
export function Stepper({ items, onSelect }: StepperProps) {
  return (
    <nav
      aria-label="Flow steps"
      className="border border-[var(--border-strong)] bg-[var(--surface)]"
    >
      <ol className="flex divide-x divide-[var(--border)]">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          const clickable = item.status === "done" || item.status === "active";
          return (
            <li key={item.id} className="flex-1 min-w-0">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => onSelect?.(item.id)}
                className={cn(
                  "group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                  clickable
                    ? "hover:bg-[var(--surface-2)] cursor-pointer"
                    : "cursor-not-allowed",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-7 shrink-0 items-center justify-center border font-mono text-xs font-bold",
                    item.status === "active" &&
                      "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]",
                    item.status === "done" &&
                      "border-[var(--accent)] text-[var(--accent)]",
                    (item.status === "upcoming" || item.status === "locked") &&
                      "border-[var(--border-strong)] text-[var(--muted)]",
                  )}
                >
                  {String(item.id).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate font-mono text-[11px] uppercase tracking-wider",
                    item.status === "active" && "text-[var(--foreground)]",
                    item.status === "done" && "text-[var(--muted-strong)]",
                    (item.status === "upcoming" || item.status === "locked") &&
                      "text-[var(--muted)]",
                  )}
                >
                  {item.label}
                </span>
                {!isLast ? (
                  <span
                    aria-hidden
                    className={cn(
                      "hidden h-[1px] w-6 lg:block",
                      item.status === "done"
                        ? "bg-[var(--accent)]"
                        : "bg-[var(--border-strong)]",
                    )}
                  />
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
