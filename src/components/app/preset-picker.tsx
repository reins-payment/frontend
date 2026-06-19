"use client";

import { cn } from "@/lib/utils";
import { MANDATE_PRESETS, type PresetId } from "@/lib/mandate-presets";

interface PresetPickerProps {
  value: PresetId;
  onChange: (id: PresetId) => void;
  disabled?: boolean;
}

/**
 * Visual radio group rendered as a row of pill cards. Each card shows the
 * preset label + a short blurb. Active card uses the accent fill so it's
 * unambiguous which preset is selected.
 */
export function PresetPicker({ value, onChange, disabled }: PresetPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Spending preset"
      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {MANDATE_PRESETS.map((preset) => {
        const active = preset.id === value;
        return (
          <button
            key={preset.id}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(preset.id)}
            className={cn(
              "flex flex-col items-start gap-1 border px-3 py-3 text-left transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              active
                ? "border-[var(--accent)] bg-[var(--surface-2)] shadow-brut-sm"
                : "border-[var(--border-strong)] bg-[var(--surface)] hover:border-[var(--foreground)]",
            )}
          >
            <span
              className={cn(
                "font-sans text-sm font-bold tracking-tight",
                active ? "text-[var(--accent)]" : "text-[var(--foreground)]",
              )}
            >
              {preset.label}
            </span>
            <span className="font-mono text-[10px] leading-relaxed text-[var(--muted)] uppercase tracking-wider">
              {preset.id === "custom"
                ? "Manual"
                : `${preset.capTotal} USDC · ${preset.expiryHours}h`}
            </span>
          </button>
        );
      })}
    </div>
  );
}
