import { NextRequest, NextResponse } from "next/server";
import { completeJson } from "@/lib/llm";
import { todayDateString, toWeekString } from "@/lib/week";
import { ParsedLogFields } from "@/lib/types";

export const runtime = "nodejs";

interface LlmParsedFields {
  title: string;
  date: string | null;
  cafeName: string | null;
  location: string | null;
  price: number | null;
  option: string | null;
  tasteSummary: string;
}

function buildSystemPrompt(): string {
  return `너는 "주간 그린티라떼" 아카이브 앱의 기록 파서야.
사용자가 날것의 텍스트(날짜/카페/맛/잡담이 뒤섞인 일기)를 입력하면, 이를 구조화된 JSON 객체 하나로만 변환해서 반환해.

스키마:
{
  "title": string,            // 짧고 매력적인 기록 제목 (한국어, 10~20자 내외)
  "date": string | null,      // 텍스트에 날짜 언급이 있으면 YYYY-MM-DD로 변환, 없으면 null
  "cafeName": string | null,
  "location": string | null,
  "price": number | null,
  "option": string | null,
  "tasteSummary": string      // 맛에 대한 한 줄 평 (15~40자, 사용자 어투를 살려 간결하게)
}

【절대 규칙 — 반드시 지켜】
- cafeName, location, price, option 네 필드는 텍스트에 "명시적으로" 언급된 경우에만 값을 채워.
  텍스트에 카페 이름/장소/가격/옵션 언급이 전혀 없으면 절대 추측하거나 상상해서 채우지 말고
  반드시 null을 반환해. "아마 이럴 것 같다"는 추론도 금지야.
- title과 tasteSummary는 원문 내용을 바탕으로 자연스럽게 요약/작문해도 되지만,
  텍스트에 없는 사실(구체적인 카페명, 가격 등)을 새로 지어내면 안 돼.
- 오늘 날짜는 ${todayDateString()}이야. "오늘", "어제" 같은 상대 표현만 이 기준으로 계산해도 되고,
  날짜 언급이 전혀 없으면 date는 null로 반환해 (호출부에서 오늘 날짜로 채울 거야).
- 반드시 위 스키마의 키만 포함한 JSON 객체 하나만 출력해. 다른 설명이나 마크다운은 절대 쓰지 마.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const text: string = (body?.text ?? "").trim();

    if (!text) {
      return NextResponse.json({ error: "기록할 텍스트를 입력해주세요." }, { status: 400 });
    }

    const parsed = await completeJson<LlmParsedFields>(buildSystemPrompt(), text);

    const date =
      parsed.date && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date) ? parsed.date : todayDateString();
    const week = toWeekString(date);

    const result: ParsedLogFields = {
      title: parsed.title?.trim() || "오늘의 그린티라떼",
      date,
      cafeName: parsed.cafeName?.trim() || null,
      location: parsed.location?.trim() || null,
      price:
        typeof parsed.price === "number" && Number.isFinite(parsed.price) ? parsed.price : null,
      option: parsed.option?.trim() || null,
      tasteSummary: parsed.tasteSummary?.trim() || "",
      rawDiary: text,
      week,
    };

    return NextResponse.json({ parsed: result });
  } catch (err) {
    console.error("parse-log error", err);
    const message = err instanceof Error ? err.message : "기록을 분석하는 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
