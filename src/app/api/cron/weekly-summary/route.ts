import { NextRequest, NextResponse } from "next/server";
import { currentWeekString } from "@/lib/week";
import { generateWeeklyReport, saveWeeklyReport } from "@/lib/weeklyReport";

export const runtime = "nodejs";

/**
 * Scheduled entry point for the weekly summary + Instagram draft.
 * Point a scheduler (Vercel Cron, GitHub Actions cron, cron-job.org, ...) at:
 *   GET /api/cron/weekly-summary
 * Optionally target a specific week with ?week=2026-W34 (defaults to the
 * current ISO week). If CRON_SECRET is set, callers must send it as
 * `Authorization: Bearer <secret>`.
 */
async function runWeeklySummary(week: string) {
  const { report } = await generateWeeklyReport(week);
  await saveWeeklyReport(report);
  return report;
}

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true; // no secret configured — open (fine for local/dev use)
  const auth = req.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const week = new URL(req.url).searchParams.get("week") || currentWeekString();

  try {
    const report = await runWeeklySummary(week);
    return NextResponse.json({ ok: true, week, report });
  } catch (err) {
    console.error("cron weekly-summary error", err);
    const message = err instanceof Error ? err.message : "주간 결산 생성 중 오류가 발생했습니다.";
    // No logs yet for the week is an expected/benign outcome for a cron run.
    return NextResponse.json({ ok: false, week, error: message }, { status: 200 });
  }
}

// Allow POST too, so the same endpoint works for schedulers that only send POST.
export const POST = GET;
