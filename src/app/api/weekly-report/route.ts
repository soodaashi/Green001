import { NextRequest, NextResponse } from "next/server";
import { getLogsByWeek } from "@/lib/db";
import { generateWeeklyReport, loadWeeklyReport, saveWeeklyReport } from "@/lib/weeklyReport";

export const runtime = "nodejs";

// GET: return a previously generated (cached) report for the week, if any.
export async function GET(req: NextRequest) {
  const week = new URL(req.url).searchParams.get("week");
  if (!week) {
    return NextResponse.json({ error: "week 값이 필요합니다." }, { status: 400 });
  }

  const logs = await getLogsByWeek(week);
  const report = await loadWeeklyReport(week, logs);
  return NextResponse.json({ report, logs });
}

// POST: generate a fresh report via the LLM and cache it (upsert by week).
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const week: string = body?.week;
    if (!week) {
      return NextResponse.json({ error: "week 값이 필요합니다." }, { status: 400 });
    }

    const { report, logs } = await generateWeeklyReport(week);
    await saveWeeklyReport(report);

    return NextResponse.json({ report, logs });
  } catch (err) {
    console.error("weekly-report error", err);
    const message =
      err instanceof Error ? err.message : "주간 리포트 생성 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
