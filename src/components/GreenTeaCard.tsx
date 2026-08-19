"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronDown, MapPin, Coins, Sparkles, Pencil, Trash2, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EditLogModal } from "@/components/EditLogModal";
import { cn, formatDateLabel, formatPrice } from "@/lib/utils";
import { GreenTeaLog } from "@/lib/types";

interface GreenTeaCardProps {
  log: GreenTeaLog;
  index?: number;
  onUpdated?: (log: GreenTeaLog) => void;
  onDeleted?: (id: string) => void;
}

export function GreenTeaCard({ log, index = 0, onUpdated, onDeleted }: GreenTeaCardProps) {
  const [showDiary, setShowDiary] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  function handleSaved(updated: GreenTeaLog) {
    onUpdated?.(updated);
  }

  async function handleDelete() {
    if (!window.confirm("이 기록을 삭제할까요? 되돌릴 수 없어요.")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/logs/${log.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      onDeleted?.(log.id);
    } catch {
      window.alert("삭제 중 오류가 발생했습니다.");
      setDeleting(false);
    }
  }

  return (
    <Card
      className="animate-fade-in-up overflow-hidden break-inside-avoid"
      style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}
    >
      <div className="group relative aspect-square w-full overflow-hidden border-b border-border bg-matcha-100">
        <Image
          src={log.imageUrl}
          alt={log.title}
          fill
          className="object-cover transition-transform duration-300 hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
          unoptimized
        />
        {log.cafeName && (
          <span className="font-label absolute left-2 top-2 rounded-[22.5px] border border-cream-50/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-cream-50 backdrop-blur-sm">
            {log.cafeName}
          </span>
        )}

        <div className="absolute right-2 top-2 flex gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            aria-label="기록 수정"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-50/70 bg-black/40 text-cream-50 backdrop-blur-sm transition hover:bg-black/60"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            aria-label="기록 삭제"
            disabled={deleting}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-50/70 bg-black/40 text-cream-50 backdrop-blur-sm transition hover:bg-black/60 disabled:opacity-60"
          >
            {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
          </button>
        </div>
      </div>

      <CardContent className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="eyebrow">{formatDateLabel(log.date)}</span>
          <Badge>{log.week}</Badge>
        </div>

        <h3 className="line-clamp-1 text-base font-medium text-matcha-900">{log.title}</h3>

        <p className="line-clamp-2 text-sm leading-[1.4] text-graphite">
          <Sparkles size={12} className="mr-1 inline text-matcha-600" />
          {log.tasteSummary}
        </p>

        <div className="flex flex-wrap gap-2 text-xs text-graphite">
          {log.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} /> {log.location}
            </span>
          )}
          {log.price !== null && (
            <span className="inline-flex items-center gap-1">
              <Coins size={12} /> {formatPrice(log.price)}
            </span>
          )}
          {log.option && <Badge>{log.option}</Badge>}
        </div>

        <button
          type="button"
          onClick={() => setShowDiary((v) => !v)}
          className="font-label flex w-full items-center justify-center gap-1 rounded-[22.5px] border border-border py-1.5 text-xs font-medium uppercase tracking-[0.04em] text-matcha-700 transition hover:border-matcha-800 hover:bg-matcha-100"
        >
          솔직한 일기 보기
          <ChevronDown
            size={14}
            className={cn("transition-transform", showDiary && "rotate-180")}
          />
        </button>

        {showDiary && (
          <p className="animate-fade-in-up whitespace-pre-wrap rounded-[10px] border border-border bg-cream-100 p-3 text-sm leading-relaxed text-graphite">
            {log.rawDiary}
          </p>
        )}
      </CardContent>

      <EditLogModal
        open={editOpen}
        log={log}
        onClose={() => setEditOpen(false)}
        onSaved={handleSaved}
      />
    </Card>
  );
}
