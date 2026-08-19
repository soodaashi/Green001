import { NextRequest, NextResponse } from "next/server";
import { deleteLog, updateLog } from "@/lib/db";
import { toWeekString } from "@/lib/week";
import { GreenTeaLog } from "@/lib/types";

export const runtime = "nodejs";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const {
      title,
      date,
      cafeName,
      location,
      price,
      option,
      tasteSummary,
      rawDiary,
      imageUrl,
    } = body ?? {};

    if (!title || !date || !tasteSummary || !rawDiary || !imageUrl) {
      return NextResponse.json({ error: "필수 필드가 누락되었습니다." }, { status: 400 });
    }

    const data: Partial<Omit<GreenTeaLog, "id" | "createdAt">> = {
      title,
      date,
      week: toWeekString(date), // always recomputed server-side, never trusted from the client
      cafeName: cafeName ?? null,
      location: location ?? null,
      price: typeof price === "number" ? price : null,
      option: option ?? null,
      tasteSummary,
      rawDiary,
      imageUrl,
    };

    const log = await updateLog(id, data);
    return NextResponse.json({ log });
  } catch (err) {
    console.error("update log error", err);
    return NextResponse.json({ error: "기록 수정 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await deleteLog(id);
  return NextResponse.json({ ok: true });
}
