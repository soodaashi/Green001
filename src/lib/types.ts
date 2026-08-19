export interface GreenTeaLog {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  week: string; // e.g. 2026-W34
  cafeName: string | null;
  location: string | null;
  price: number | null;
  option: string | null;
  tasteSummary: string;
  rawDiary: string;
  imageUrl: string;
  createdAt: string;
}

export interface ParsedLogFields {
  title: string;
  date: string;
  cafeName: string | null;
  location: string | null;
  price: number | null;
  option: string | null;
  tasteSummary: string;
  rawDiary: string;
  week: string;
}

export interface WeeklyReport {
  week: string;
  summary: string;
  bestPick: {
    logId: string | null;
    title: string;
    reason: string;
  };
  slides: WeeklyReportSlide[];
  drinkPosts: WeeklyDrinkPost[];
  caption: string;
  hashtags: string[];
}

export interface WeeklyReportSlide {
  type: "cover" | "drink" | "best" | "closing";
  logId?: string | null;
  heading: string;
  body: string;
  imageUrl?: string | null;
}

/** A single-drink Instagram post, formatted per geminicode.md's template. */
export interface WeeklyDrinkPost {
  logId: string;
  volNumber: number;
  imageUrl: string | null;
  oneLineReview: string;
  diaryRetold: string;
  recommendation: string;
  /** Fully composed geminicode.md-formatted post, ready to copy/paste. */
  text: string;
}
