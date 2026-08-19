import Link from "next/link";
import { Leaf, ArrowUpRight } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-ink">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-matcha-800 text-matcha-800">
            <Leaf size={14} />
          </span>
          <span className="font-label text-xs font-medium uppercase tracking-[0.14em]">
            Weekly Green Tea Latte
          </span>
        </Link>
        <Link
          href="/weekly"
          className="font-label inline-flex items-center gap-1 rounded-[22.5px] border border-matcha-800 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.08em] text-matcha-800 transition hover:bg-matcha-100"
        >
          주간 결산
          <ArrowUpRight size={13} />
        </Link>
      </div>
    </header>
  );
}
