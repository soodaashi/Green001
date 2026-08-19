import { supabase } from "@/lib/supabase";
import { completeJson } from "@/lib/llm";
import { getLogsByWeek } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { GreenTeaLog, WeeklyDrinkPost, WeeklyReport, WeeklyReportSlide } from "@/lib/types";

const SYSTEM_PROMPT = `너는 "주간 그린티라떼" 아카이브의 인스타그램 콘텐츠 작가야.
사용자가 이번 주에 마신 그린티라떼 기록 목록(JSON)을 주면, 아래 스키마의 JSON 객체 하나만 출력해.
톤은 다정하고 담백하며 살짝 위트있는 말차 감성으로.

스키마:
{
  "summary": string,
  "bestPick": {
    "logId": string,
    "title": string,
    "reason": string
  },
  "slides": [
    {
      "type": "cover" | "drink" | "best" | "closing",
      "logId": string | null,
      "heading": string,
      "body": string
    }
  ],
  "drinkPosts": [
    {
      "logId": string,
      "oneLineReview": string,
      "diaryRetold": string,
      "recommendation": string
    }
  ],
  "caption": string,
  "hashtags": string[]
}

규칙:
- summary는 제공된 로그에 실제로 있는 내용(마신 개수, 카페 이름, 맛 코멘트)만 근거로 3~5문장 작성해.
  제공되지 않은 사실(카페 방문 이력, 가격대 등)을 지어내지 마.
- slides의 drink 타입은 반드시 제공된 로그 개수만큼 만들고, 순서는 표지 1장 → 음료별 1장씩 → 베스트 1장 → 클로징 1장.
  이 slides의 body는 카드뉴스 이미지 위에 얹는 짧은 문구라 30~60자로 간결하게.
- drinkPosts는 반드시 제공된 로그 개수만큼, logs 배열과 같은 순서로 하나씩 만들어.
  - "oneLineReview": tasteSummary/rawDiary 내용을 바탕으로 깔끔하게 정제한 맛 한줄평 (1문장)
  - "diaryRetold": 반드시 해당 로그의 rawDiary에 실제로 적힌 내용만 재료로 써서, 친근하고 재치있는 말투로
    3~4줄 분량으로 다시 풀어쓴 이야기. 원문에 없는 새 에피소드나 사실을 창작하지 마. 줄바꿈은 \\n으로 구분.
  - "recommendation": 이 음료를 어떤 상황이나 취향의 사람에게 추천하면 좋을지 한 줄 추천 문구 (따옴표 없이 문장만)
- bestPick.logId는 반드시 제공된 로그 중 하나의 id여야 해.
- 순수 JSON 객체 하나만 출력하고 마크다운이나 설명은 쓰지 마.`;

interface LlmDrinkPost {
  logId: string;
  oneLineReview: string;
  diaryRetold: string;
  recommendation: string;
}

interface LlmWeeklyResult {
  summary: string;
  bestPick: { logId: string; title: string; reason: string };
  slides: Array<{ type: WeeklyReportSlide["type"]; logId: string | null; heading: string; body: string }>;
  drinkPosts: LlmDrinkPost[];
  caption: string;
  hashtags: string[];
}

interface SlideCore {
  type: WeeklyReportSlide["type"];
  logId?: string | null;
  heading: string;
  body: string;
}

function hydrateSlides(slides: SlideCore[], logById: Map<string, GreenTeaLog>): WeeklyReportSlide[] {
  return slides.map((s) => ({
    type: s.type,
    logId: s.logId,
    heading: s.heading,
    body: s.body,
    imageUrl: s.logId ? logById.get(s.logId)?.imageUrl ?? null : null,
  }));
}

/**
 * Renders one drink's AI-written pieces into the geminicode.md Instagram
 * post template. Location/price/option lines are composed from the log's
 * *current* data (not baked into the DB row), so editing a log later keeps
 * this text in sync without needing to regenerate the whole report.
 */
function composeDrinkPostText(
  log: GreenTeaLog,
  volNumber: number,
  ai: Pick<LlmDrinkPost, "oneLineReview" | "diaryRetold" | "recommendation">
): string {
  const vol = String(volNumber).padStart(2, "0");
  const cafeLabel = log.cafeName ?? "이름 모를 카페";
  const placeLine =
    log.cafeName && log.location
      ? `${log.cafeName} · ${log.location}`
      : log.cafeName || log.location || "위치 미기록";
  const priceLine = `${formatPrice(log.price)}${log.option ? ` · ${log.option}` : ""}`;
  const cafeTag = log.cafeName ? ` #${log.cafeName.replace(/\s+/g, "")}` : "";

  return [
    `[주간 그린티라떼] Vol.${vol} | ${cafeLabel}`,
    "",
    `📍 ${placeLine}`,
    `🏷️ ${priceLine}`,
    "",
    `🍵 한줄평: ${ai.oneLineReview}`,
    "",
    `💬 그린티 일기:`,
    ai.diaryRetold,
    "",
    `💡 한 줄 추천:`,
    `"${ai.recommendation}"`,
    "",
    `#주간그린티라떼 #그린티라떼 #말차라떼 #녹차라떼 #카페기록${cafeTag}`,
  ].join("\n");
}

interface DrinkPostCore {
  logId: string;
  oneLineReview: string;
  diaryRetold: string;
  recommendation: string;
}

function hydrateDrinkPosts(posts: DrinkPostCore[], logs: GreenTeaLog[]): WeeklyDrinkPost[] {
  const logById = new Map(logs.map((l) => [l.id, l]));
  // Vol numbers follow the week's date order (logs is already date-ascending),
  // not the LLM's output order, so they stay stable and predictable.
  const volByLogId = new Map(logs.map((l, i) => [l.id, i + 1]));

  return posts
    .filter((p) => logById.has(p.logId))
    .map((p) => {
      const log = logById.get(p.logId) as GreenTeaLog;
      const volNumber = volByLogId.get(p.logId) ?? 1;
      return {
        logId: p.logId,
        volNumber,
        imageUrl: log.imageUrl,
        oneLineReview: p.oneLineReview,
        diaryRetold: p.diaryRetold,
        recommendation: p.recommendation,
        text: composeDrinkPostText(log, volNumber, p),
      };
    })
    .sort((a, b) => a.volNumber - b.volNumber);
}

/**
 * Calls the LLM to build a fresh weekly report from the week's logs.
 * Throws if there are no logs for that week.
 */
export async function generateWeeklyReport(
  week: string
): Promise<{ report: WeeklyReport; logs: GreenTeaLog[] }> {
  const logs = await getLogsByWeek(week);
  if (logs.length === 0) {
    throw new Error("이번 주에 기록된 그린티라떼가 없습니다.");
  }

  const userPayload = {
    week,
    logs: logs.map((l) => ({
      id: l.id,
      title: l.title,
      date: l.date,
      cafeName: l.cafeName,
      location: l.location,
      price: l.price,
      option: l.option,
      tasteSummary: l.tasteSummary,
      rawDiary: l.rawDiary,
    })),
  };

  const result = await completeJson<LlmWeeklyResult>(SYSTEM_PROMPT, JSON.stringify(userPayload));
  const logById = new Map(logs.map((l) => [l.id, l]));

  const report: WeeklyReport = {
    week,
    summary: result.summary,
    bestPick: {
      logId: result.bestPick?.logId ?? null,
      title: result.bestPick?.title ?? logs[0].title,
      reason: result.bestPick?.reason ?? "",
    },
    slides: hydrateSlides(result.slides ?? [], logById),
    drinkPosts: hydrateDrinkPosts(result.drinkPosts ?? [], logs),
    caption: result.caption ?? "",
    hashtags: result.hashtags ?? [],
  };

  return { report, logs };
}

interface WeeklyReportRow {
  week: string;
  summary: string;
  best_pick_log_id: string | null;
  best_pick_title: string;
  best_pick_reason: string;
  slides_json: string;
  drink_posts_json: string;
  caption: string;
  hashtags_json: string;
}

/** Upserts the report into weekly_report (one row per ISO week). */
export async function saveWeeklyReport(report: WeeklyReport): Promise<void> {
  const row: WeeklyReportRow = {
    week: report.week,
    summary: report.summary,
    best_pick_log_id: report.bestPick.logId,
    best_pick_title: report.bestPick.title,
    best_pick_reason: report.bestPick.reason,
    // image_url is re-derived from logs on read, so we don't persist it
    slides_json: JSON.stringify(
      report.slides.map(({ type, logId, heading, body }) => ({ type, logId, heading, body }))
    ),
    // Only the AI-written raw pieces are persisted; `text`/`imageUrl` are
    // recomposed from live log data on every read (see hydrateDrinkPosts) so
    // editing a log later (price, cafe, photo) keeps this text in sync.
    drink_posts_json: JSON.stringify(
      report.drinkPosts.map(({ logId, oneLineReview, diaryRetold, recommendation }) => ({
        logId,
        oneLineReview,
        diaryRetold,
        recommendation,
      }))
    ),
    caption: report.caption,
    hashtags_json: JSON.stringify(report.hashtags),
  };

  const { error } = await supabase.from("weekly_report").upsert(row, { onConflict: "week" });
  if (error) throw new Error(error.message);
}

/** Loads a previously generated report for a week, re-hydrating slide/post photos + text from logs. */
export async function loadWeeklyReport(
  week: string,
  logs?: GreenTeaLog[]
): Promise<WeeklyReport | null> {
  const { data: row, error } = await supabase
    .from("weekly_report")
    .select("*")
    .eq("week", week)
    .maybeSingle<WeeklyReportRow>();
  if (error) throw new Error(error.message);
  if (!row) return null;

  const resolvedLogs = logs ?? (await getLogsByWeek(week));
  const logById = new Map(resolvedLogs.map((l) => [l.id, l]));
  const slides = JSON.parse(row.slides_json) as Array<
    Pick<WeeklyReportSlide, "type" | "logId" | "heading" | "body">
  >;
  const drinkPosts = JSON.parse(row.drink_posts_json || "[]") as DrinkPostCore[];

  return {
    week: row.week,
    summary: row.summary,
    bestPick: {
      logId: row.best_pick_log_id,
      title: row.best_pick_title,
      reason: row.best_pick_reason,
    },
    slides: hydrateSlides(slides, logById),
    drinkPosts: hydrateDrinkPosts(drinkPosts, resolvedLogs),
    caption: row.caption,
    hashtags: JSON.parse(row.hashtags_json) as string[],
  };
}
