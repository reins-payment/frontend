"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface DisclosureProps {
  label: string;
  /** Optional hint text shown right of the label. */
  hint?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/**
 * Lightweight collapsible. Used to hide rarely-edited fields behind a toggle
 * so the primary form stays uncluttered.
 */
export function Disclosure({ label, hint, defaultOpen = false, children }: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-[var(--border)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left hover:bg-[var(--surface-2)]"
      >
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--muted-strong)]">
            {label}
          </span>
          {hint ? (
            <span className="font-mono text-[10px] text-[var(--muted)] uppercase tracking-wider">
              {hint}
            </span>
          ) : null}
        </div>
        <ChevronDown
          className={cn("size-4 text-[var(--muted-strong)] transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <div className="border-t border-[var(--border)] px-3 py-4">{children}</div>
      ) : null}
    </div>
  );
}
