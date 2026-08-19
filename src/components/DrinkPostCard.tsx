"use client";

import * as React from "react";
import Image from "next/image";
import { Copy, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WeeklyDrinkPost } from "@/lib/types";

/** Renders one drink's Instagram-post draft (geminicode.md template) with its own copy button. */
export function DrinkPostCard({ post }: { post: WeeklyDrinkPost }) {
  const [copied, setCopied] = React.useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(post.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        {post.imageUrl && (
          <div className="relative aspect-square w-full shrink-0 border-b border-border sm:w-40 sm:border-b-0 sm:border-r">
            <Image
              src={post.imageUrl}
              alt={`Vol.${String(post.volNumber).padStart(2, "0")}`}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 160px"
              unoptimized
            />
          </div>
        )}
        <CardContent className="flex-1 space-y-3">
          <div className="flex items-center justify-between">
            <span className="eyebrow">Vol.{String(post.volNumber).padStart(2, "0")}</span>
            <Button variant="ghost" size="sm" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check size={14} /> 복사됨
                </>
              ) : (
                <>
                  <Copy size={14} /> 복사
                </>
              )}
            </Button>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-graphite">{post.text}</p>
        </CardContent>
      </div>
    </Card>
  );
}
