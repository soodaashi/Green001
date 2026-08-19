import { GreenTeaLog } from "@/lib/types";
import { GreenTeaCard } from "@/components/GreenTeaCard";
import { Leaf } from "lucide-react";

interface GalleryGridProps {
  logs: GreenTeaLog[];
  onUpdated?: (log: GreenTeaLog) => void;
  onDeleted?: (id: string) => void;
}

export function GalleryGrid({ logs, onUpdated, onDeleted }: GalleryGridProps) {
  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-[15px] border border-dashed border-matcha-400 py-24 text-center text-matcha-700">
        <Leaf size={28} />
        <p className="text-sm font-medium">아직 기록된 그린티라떼가 없어요.</p>
        <p className="eyebrow">우측 하단 버튼으로 첫 기록을 남겨보세요</p>
      </div>
    );
  }

  return (
    <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 [&>*]:mb-4">
      {logs.map((log, i) => (
        <GreenTeaCard key={log.id} log={log} index={i} onUpdated={onUpdated} onDeleted={onDeleted} />
      ))}
    </div>
  );
}
