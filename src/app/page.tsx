"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { FilterBar } from "@/components/FilterBar";
import { GalleryGrid } from "@/components/GalleryGrid";
import { QuickInputModal } from "@/components/QuickInputModal";
import { GreenTeaLog } from "@/lib/types";

export default function HomePage() {
  const [logs, setLogs] = React.useState<GreenTeaLog[]>([]);
  const [weeks, setWeeks] = React.useState<string[]>([]);
  const [cafes, setCafes] = React.useState<string[]>([]);
  const [selectedWeek, setSelectedWeek] = React.useState<string | null>(null);
  const [selectedCafe, setSelectedCafe] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);

  const fetchLogs = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedWeek) params.set("week", selectedWeek);
    if (selectedCafe) params.set("cafe", selectedCafe);
    const res = await fetch(`/api/logs?${params.toString()}`);
    const data = await res.json();
    setLogs(data.logs ?? []);
    setWeeks(data.weeks ?? []);
    setCafes(data.cafes ?? []);
    setLoading(false);
  }, [selectedWeek, selectedCafe]);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial + filter-driven data fetch
    fetchLogs();
  }, [fetchLogs]);

  function handleCreated(log: GreenTeaLog) {
    setLogs((prev) => [log, ...prev]);
    setWeeks((prev) => (prev.includes(log.week) ? prev : [log.week, ...prev].sort().reverse()));
    if (log.cafeName && !cafes.includes(log.cafeName)) {
      setCafes((prev) => [...prev, log.cafeName as string].sort());
    }
  }

  function handleUpdated(log: GreenTeaLog) {
    setLogs((prev) => prev.map((l) => (l.id === log.id ? log : l)));
    if (log.cafeName && !cafes.includes(log.cafeName)) {
      setCafes((prev) => [...prev, log.cafeName as string].sort());
    }
  }

  function handleDeleted(id: string) {
    setLogs((prev) => prev.filter((l) => l.id !== id));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <section className="hero-wash mb-10 rounded-[15px] border border-border px-5 py-14 sm:px-10 sm:py-20">
        <p className="eyebrow mb-4">Green Tea Archive</p>
        <h1 className="display-headline max-w-2xl text-[40px] sm:text-[64px]">
          나만의 그린티라떼
          <br />
          아카이브
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-[1.5] text-graphite">
          이번 주 마신 그린티라떼, 사진 한 장과 짧은 메모만 남기면 AI가 예쁘게 정리해드려요.
        </p>
      </section>

      <div className="mb-6">
        <FilterBar
          weeks={weeks}
          cafes={cafes}
          selectedWeek={selectedWeek}
          selectedCafe={selectedCafe}
          onWeekChange={setSelectedWeek}
          onCafeChange={setSelectedCafe}
        />
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-matcha-600">불러오는 중...</div>
      ) : (
        <GalleryGrid logs={logs} onUpdated={handleUpdated} onDeleted={handleDeleted} />
      )}

      <button
        type="button"
        onClick={() => setModalOpen(true)}
        aria-label="오늘의 그린티라떼 기록하기"
        className="fixed bottom-6 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full border border-matcha-800 bg-matcha-800 text-cream-50 transition hover:scale-105 hover:bg-matcha-900 active:scale-95 sm:h-16 sm:w-16"
      >
        <Plus size={26} />
      </button>

      <QuickInputModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
