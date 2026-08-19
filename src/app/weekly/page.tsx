"use client";

import * as React from "react";
import { Sparkles, Loader2, Copy, Check, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GreenTeaCard } from "@/components/GreenTeaCard";
import { CardNewsSlide } from "@/components/CardNewsSlide";
import { DrinkPostCard } from "@/components/DrinkPostCard";
import { GreenTeaLog, WeeklyReport } from "@/lib/types";
import { currentWeekString } from "@/lib/week";

export default function WeeklyPage() {
  const [week, setWeek] = React.useState(currentWeekString());
  const [weeks, setWeeks] = React.useState<string[]>([]);
  const [logs, setLogs] = React.useState<GreenTeaLog[]>([]);
  const [loadingLogs, setLoadingLogs] = React.useState(true);
  const [report, setReport] = React.useState<WeeklyReport | null>(null);
  const [generating, setGenerating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [feedCopied, setFeedCopied] = React.useState(false);

  const fetchWeek = React.useCallback(async (w: string) => {
    setLoadingLogs(true);
    setReport(null);
    setError(null);

    const logsRes = await fetch(`/api/logs?week=${encodeURIComponent(w)}`);
    const logsData = await logsRes.json();
    setLogs(logsData.logs ?? []);
    setWeeks(logsData.weeks ?? []);
    setLoadingLogs(false);

    // Show a previously generated draft for this week if one is cached.
    const reportRes = await fetch(`/api/weekly-report?week=${encodeURIComponent(w)}`);
    const reportData = await reportRes.json();
    if (reportData.report) setReport(reportData.report);
  }, []);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- week change refetches logs + cached report
    fetchWeek(week);
  }, [week, fetchWeek]);

  async function handleGenerate() {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/weekly-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ week }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "생성에 실패했습니다.");
      setReport(data.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : "생성 중 오류가 발생했습니다.");
    } finally {
      setGenerating(false);
    }
  }

  // Fixed template ("피드 총평 양식") — not AI-generated, always this exact
  // intro/hashtag pair, followed by one "vol. N 가게명 / 한줄평" block per drink.
  function buildFeedSummaryText(): string {
    if (!report) return "";
    const logById = new Map(logs.map((l) => [l.id, l]));
    const header = "이번 주의 그린티라떼 한 잔, 어때요? 다양한 맛의 향연을 즐겨보세요!";
    const hashtags = "#그린티라떼 #맛있는주간 #말차사랑 #카페투어 #프랜차이즈";
    const volLines = report.drinkPosts.flatMap((post) => {
      const cafeName = logById.get(post.logId)?.cafeName ?? "이름 모를 카페";
      return [`vol. ${post.volNumber} ${cafeName}`, post.oneLineReview];
    });
    return [header, hashtags, "", ...volLines].join("\n");
  }

  async function handleCopyFeedSummary() {
    await navigator.clipboard.writeText(buildFeedSummaryText());
    setFeedCopied(true);
    setTimeout(() => setFeedCopied(false), 2000);
  }

  async function handleCopy() {
    if (!report) return;
    const text = [
      `[${report.week} 주간 그린티라떼 결산]`,
      "",
      report.summary,
      "",
      `🏆 이주의 베스트: ${report.bestPick.title}`,
      report.bestPick.reason,
      "",
      report.caption,
      "",
      report.hashtags.join(" "),
    ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <section className="hero-wash mb-8 rounded-[15px] border border-border px-5 py-10 sm:px-8 sm:py-14">
        <p className="eyebrow mb-4">Weekly Recap</p>
        <h1 className="display-headline text-[32px] sm:text-[44px]">
          주간 결산 &amp; 인스타 콘텐츠
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-[1.5] text-graphite">
          이번 주 마신 그린티라떼를 모아 인스타그램 카드뉴스 초안을 만들어드려요.
        </p>
      </section>

      {/* Week selector */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="week"
          value={week}
          onChange={(e) => e.target.value && setWeek(e.target.value)}
          className="h-9 rounded-[22.5px] border border-border bg-cream-50 px-3 text-sm text-matcha-800 focus:outline-none focus:border-matcha-700"
        />
        {weeks.map((w) => (
          <button
            key={w}
            onClick={() => setWeek(w)}
            className={`font-label rounded-[22.5px] border px-3 py-1.5 text-xs font-medium transition ${
              w === week
                ? "border-matcha-800 bg-matcha-800 text-cream-50"
                : "border-matcha-800/40 text-matcha-700 hover:border-matcha-800 hover:bg-matcha-100"
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      {/* Aggregated list */}
      <section className="mt-8">
        <p className="eyebrow mb-3">
          {week} 기록 {logs.length > 0 && `· ${logs.length}건`}
        </p>
        {loadingLogs ? (
          <p className="text-sm text-graphite">불러오는 중...</p>
        ) : logs.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-graphite">
              이 주차에는 아직 기록이 없어요. 메인 화면에서 먼저 그린티라떼를 기록해보세요 🍵
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {logs.map((log, i) => (
              <GreenTeaCard
                key={log.id}
                log={log}
                index={i}
                onUpdated={(updated) =>
                  setLogs((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
                }
                onDeleted={(id) => setLogs((prev) => prev.filter((l) => l.id !== id))}
              />
            ))}
          </div>
        )}
      </section>

      {/* Generate button */}
      {logs.length > 0 && (
        <div className="mt-6">
          <Button size="lg" className="w-full sm:w-auto" onClick={handleGenerate} disabled={generating}>
            {generating ? (
              <>
                <Loader2 size={18} className="animate-spin" /> 초안 생성 중...
              </>
            ) : report ? (
              <>
                <Sparkles size={18} /> 초안 다시 생성
              </>
            ) : (
              <>
                <Sparkles size={18} /> 주간 인스타 초안 생성
              </>
            )}
          </Button>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>
      )}

      {/* Report result */}
      {report && (
        <section className="mt-10 space-y-8">
          <Card>
            <CardContent className="space-y-4">
              <p className="eyebrow">이번 주 총평</p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-graphite">
                {report.summary}
              </p>
              <div className="flex items-start gap-2 rounded-[10px] border border-matcha-800/30 p-3 text-sm text-matcha-900">
                <Trophy size={16} className="mt-0.5 shrink-0 text-matcha-700" />
                <div>
                  <p className="font-medium">이주의 베스트: {report.bestPick.title}</p>
                  <p className="text-graphite">{report.bestPick.reason}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="eyebrow">피드 총평 (복붙용)</p>
                <Button variant="ghost" size="sm" onClick={handleCopyFeedSummary}>
                  {feedCopied ? (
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
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-graphite">
                {buildFeedSummaryText()}
              </p>
            </CardContent>
          </Card>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="eyebrow">카드뉴스 프리뷰 (4:5)</p>
              <Button variant="ghost" size="sm" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check size={14} /> 복사됨
                  </>
                ) : (
                  <>
                    <Copy size={14} /> 총평+캡션 복사
                  </>
                )}
              </Button>
            </div>
            <div className="flex gap-3 overflow-x-auto snap-x pb-2">
              {report.slides.map((slide, i) => (
                <CardNewsSlide key={i} slide={slide} />
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow mb-3">음료별 상세 포스트 ({report.drinkPosts.length}개)</p>
            <div className="space-y-3">
              {report.drinkPosts.map((post) => (
                <DrinkPostCard key={post.logId} post={post} />
              ))}
            </div>
          </div>

          <Card>
            <CardContent className="space-y-2">
              <p className="eyebrow">피드 캡션</p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-graphite">
                {report.caption}
              </p>
              <p className="text-sm text-matcha-700">{report.hashtags.join(" ")}</p>
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}
