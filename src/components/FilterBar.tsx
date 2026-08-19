"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FilterBarProps {
  weeks: string[];
  cafes: string[];
  selectedWeek: string | null;
  selectedCafe: string | null;
  onWeekChange: (week: string | null) => void;
  onCafeChange: (cafe: string | null) => void;
}

export function FilterBar({
  weeks,
  cafes,
  selectedWeek,
  selectedCafe,
  onWeekChange,
  onCafeChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <FilterGroup label="주차">
        <Chip active={selectedWeek === null} onClick={() => onWeekChange(null)}>
          전체
        </Chip>
        {weeks.map((w) => (
          <Chip key={w} active={selectedWeek === w} onClick={() => onWeekChange(w)}>
            {w}
          </Chip>
        ))}
      </FilterGroup>

      {cafes.length > 0 && (
        <FilterGroup label="카페">
          <Chip active={selectedCafe === null} onClick={() => onCafeChange(null)}>
            전체
          </Chip>
          {cafes.map((c) => (
            <Chip key={c} active={selectedCafe === c} onClick={() => onCafeChange(c)}>
              {c}
            </Chip>
          ))}
        </FilterGroup>
      )}
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      <span className="eyebrow shrink-0">{label}</span>
      <div className="flex gap-1.5">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "font-label shrink-0 whitespace-nowrap rounded-[22.5px] border px-3 py-1 text-xs font-medium transition",
        active
          ? "border-matcha-800 bg-matcha-800 text-cream-50"
          : "border-matcha-800/40 text-matcha-700 hover:border-matcha-800 hover:bg-matcha-100"
      )}
    >
      {children}
    </button>
  );
}
