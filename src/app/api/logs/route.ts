import { NextRequest, NextResponse } from "next/server";
import { insertLog, listLogs, listWeeks, listCafes } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const week = searchParams.get("week") || undefined;
  const cafe = searchParams.get("cafe") || undefined;

  const [logs, weeks, cafes] = await Promise.all([
    listLogs({ week, cafe }),
    listWeeks(),
    listCafes(),
  ]);

  return NextResponse.json({ logs, weeks, cafes });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, date, week, cafeName, location, price, option, tasteSummary, rawDiary, imageUrl } =
      body ?? {};

    if (!title || !date || !week || !tasteSummary || !rawDiary || !imageUrl) {
      return NextResponse.json({ error: "필수 필드가 누락되었습니다." }, { status: 400 });
    }

    const log = await insertLog({
      title,
      date,
      week,
      cafeName: cafeName ?? null,
      location: location ?? null,
      price: typeof price === "number" ? price : null,
      option: option ?? null,
      tasteSummary,
      rawDiary,
      imageUrl,
    });

    return NextResponse.json({ log }, { status: 201 });
  } catch (err) {
    console.error("create log error", err);
    return NextResponse.json({ error: "기록 저장 중 오류가 발생했습니다." }, { status: 500 });
  }
}
