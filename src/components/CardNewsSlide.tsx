"use client";

import * as React from "react";
import { toPng } from "html-to-image";
import Image from "next/image";
import { Leaf, Trophy, Download, Loader2 } from "lucide-react";
import { WeeklyReportSlide } from "@/lib/types";
import { cn } from "@/lib/utils";

const typeStyle: Record<WeeklyReportSlide["type"], string> = {
  cover: "from-matcha-900/90 via-matcha-800/60 to-matcha-900/20",
  drink: "from-black/70 via-black/20 to-transparent",
  best: "from-matcha-900/90 via-matcha-800/50 to-transparent",
  closing: "from-matcha-900/90 via-matcha-800/70 to-matcha-900/40",
};

export function CardNewsSlide({ slide }: { slide: WeeklyReportSlide }) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = React.useState(false);

  async function handleDownload() {
    const el = cardRef.current;
    if (!el) return;
    setDownloading(true);

    // The on-screen card clips its corners with border-radius+overflow so it
    // looks like a rounded card in the UI — but that same clipping would
    // literally cut photo pixels out of the exported file. Flatten to a
    // sharp rectangle just for the capture, then restore the rounded look.
    const prevRadius = el.style.borderRadius;
    const prevOverflow = el.style.overflow;
    el.style.borderRadius = "0px";
    el.style.overflow = "visible";

    try {
      const dataUrl = await toPng(el, {
        pixelRatio: 2,
        cacheBust: true,
        width: el.offsetWidth,
        height: el.offsetHeight,
      });
      const link = document.createElement("a");
      link.download = `weekly-greentea-${slide.type}${slide.logId ? `-${slide.logId}` : ""}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("card download failed", err);
      window.alert("이미지 저장에 실패했습니다.");
    } finally {
      el.style.borderRadius = prevRadius;
      el.style.overflow = prevOverflow;
      setDownloading(false);
    }
  }

  return (
    <div className="group relative aspect-[4/5] w-full shrink-0 snap-center sm:w-64">
      <div
        ref={cardRef}
        className="absolute inset-0 overflow-hidden rounded-[15px] border border-border bg-matcha-800"
      >
        {slide.imageUrl ? (
          <Image
            src={slide.imageUrl}
            alt={slide.heading}
            fill
            className="object-cover"
            sizes="256px"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-matcha-700 to-matcha-900" />
        )}
        <div className={cn("absolute inset-0 bg-gradient-to-t", typeStyle[slide.type])} />

        <div className="absolute inset-0 flex flex-col justify-between p-5 text-cream-50">
          <div className="font-label flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.14em] opacity-90">
            {slide.type === "best" ? <Trophy size={12} /> : <Leaf size={12} />}
            {labelFor(slide.type)}
          </div>
          <div>
            <h3 className="display-headline text-xl text-cream-50 sm:text-2xl">{slide.heading}</h3>
            <p className="mt-1 text-sm leading-snug opacity-95">{slide.body}</p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        aria-label="이미지 저장"
        className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-cream-50/70 bg-black/40 text-cream-50 opacity-0 backdrop-blur-sm transition hover:bg-black/60 group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-60"
      >
        {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
      </button>
    </div>
  );
}

function labelFor(type: WeeklyReportSlide["type"]) {
  switch (type) {
    case "cover":
      return "COVER";
    case "drink":
      return "THIS WEEK";
    case "best":
      return "WEEKLY BEST";
    case "closing":
      return "CLOSING";
  }
}
