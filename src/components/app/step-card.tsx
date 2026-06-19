"use client";

import { Check, Lock, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

export type StepStatus = "active" | "done" | "locked" | "upcoming";

interface StepCardProps {
  index: number;
  status: StepStatus;
  title: string;
  /** Optional short summary shown right of the title when status is "done". */
  summary?: React.ReactNode;
  /** Caption under the title, only shown when active. */
  description?: React.ReactNode;
  /** Hide the body entirely when status is done/locked. */
  children?: React.ReactNode;
  /** Called when user clicks the "Edit" link on a done step. */
  onEdit?: () => void;
}

/**
 * StepCard is the visual container for one step in the /app flow. It renders:
 * - active   → big card with accent border + body
 * - done     → compact card with green check + summary + Edit link
 * - upcoming → muted card, body hidden
 * - locked   → muted card with lock icon, body hidden
 */
export function StepCard({
  index,
  status,
  title,
  summary,
  description,
  children,
  onEdit,
}: StepCardProps) {
  const isActive = status === "active";
  const isDone = status === "done";
  const isLocked = status === "locked";

  return (
    <section
      data-status={status}
      className={cn(
        "border bg-[var(--surface)] transition-[border-color,box-shadow] duration-200",
        isActive && "border-[var(--accent)] shadow-brut-soft",
        isDone && "border-[var(--border-strong)]",
        (status === "upcoming" || isLocked) && "border-[var(--border)] opacity-70",
      )}
    >
      <header
        className={cn(
          "flex items-center gap-4 px-5 py-4",
          isActive ? "border-b border-[var(--border)]" : "",
        )}
      >
        <StepBadge index={index} status={status} />
        <div className="flex-1 min-w-0">
          <h3
            className={cn(
              "font-sans text-base font-bold tracking-tight",
              isLocked ? "text-[var(--muted)]" : "text-[var(--foreground)]",
            )}
          >
            {title}
          </h3>
          {isActive && description ? (
            <p className="mt-0.5 font-mono text-[11px] text-[var(--muted)] uppercase tracking-wider">
              {description}
            </p>
          ) : null}
          {isDone && summary ? (
            <p className="mt-0.5 font-mono text-[11px] text-[var(--muted-strong)] break-all">
              {summary}
            </p>
          ) : null}
        </div>
        {isDone && onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--muted-strong)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
          >
            <Pencil className="size-3" />
            Edit
          </button>
        ) : null}
      </header>

      {isActive ? <div className="px-5 py-5">{children}</div> : null}
    </section>
  );
}

function StepBadge({ index, status }: { index: number; status: StepStatus }) {
  if (status === "done") {
    return (
      <div className="inline-flex size-9 shrink-0 items-center justify-center border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]">
        <Check className="size-4" strokeWidth={3} />
      </div>
    );
  }
  if (status === "locked") {
    return (
      <div className="inline-flex size-9 shrink-0 items-center justify-center border border-[var(--border)] text-[var(--muted)]">
        <Lock className="size-4" />
      </div>
    );
  }
  return (
    <div
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center border font-mono text-sm font-bold",
        status === "active"
          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
          : "border-[var(--border-strong)] text-[var(--muted)]",
      )}
    >
      {String(index).padStart(2, "0")}
    </div>
  );
}
