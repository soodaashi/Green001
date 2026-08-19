import { supabase } from "@/lib/supabase";
import { GreenTeaLog } from "@/lib/types";

const TABLE = "green_tea_log";

interface Row {
  id: string;
  title: string;
  date: string;
  week: string;
  cafe_name: string | null;
  location: string | null;
  price: number | null;
  option: string | null;
  taste_summary: string;
  raw_diary: string;
  image_url: string;
  created_at: string;
}

function fromRow(row: Row): GreenTeaLog {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    week: row.week,
    cafeName: row.cafe_name,
    location: row.location,
    price: row.price,
    option: row.option,
    tasteSummary: row.taste_summary,
    rawDiary: row.raw_diary,
    imageUrl: row.image_url,
    createdAt: row.created_at,
  };
}

function toRow(
  log: Partial<Omit<GreenTeaLog, "id" | "createdAt">>
): Partial<Omit<Row, "id" | "created_at">> {
  const row: Partial<Omit<Row, "id" | "created_at">> = {};
  if (log.title !== undefined) row.title = log.title;
  if (log.date !== undefined) row.date = log.date;
  if (log.week !== undefined) row.week = log.week;
  if (log.cafeName !== undefined) row.cafe_name = log.cafeName;
  if (log.location !== undefined) row.location = log.location;
  if (log.price !== undefined) row.price = log.price;
  if (log.option !== undefined) row.option = log.option;
  if (log.tasteSummary !== undefined) row.taste_summary = log.tasteSummary;
  if (log.rawDiary !== undefined) row.raw_diary = log.rawDiary;
  if (log.imageUrl !== undefined) row.image_url = log.imageUrl;
  return row;
}

export async function insertLog(
  log: Omit<GreenTeaLog, "id" | "createdAt">
): Promise<GreenTeaLog> {
  const { data, error } = await supabase
    .from(TABLE)
    .insert(toRow(log))
    .select()
    .single();
  if (error) throw new Error(error.message);
  return fromRow(data as Row);
}

export async function listLogs(filters?: {
  week?: string;
  cafe?: string;
}): Promise<GreenTeaLog[]> {
  let query = supabase.from(TABLE).select("*");
  if (filters?.week) query = query.eq("week", filters.week);
  if (filters?.cafe) query = query.eq("cafe_name", filters.cafe);
  query = query.order("date", { ascending: false }).order("created_at", { ascending: false });

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as Row[]).map(fromRow);
}

export async function getLogsByWeek(week: string): Promise<GreenTeaLog[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("week", week)
    .order("date", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data as Row[]).map(fromRow);
}

export async function listWeeks(): Promise<string[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("week")
    .order("week", { ascending: false });
  if (error) throw new Error(error.message);
  return Array.from(new Set((data as { week: string }[]).map((r) => r.week)));
}

export async function listCafes(): Promise<string[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("cafe_name")
    .not("cafe_name", "is", null)
    .order("cafe_name", { ascending: true });
  if (error) throw new Error(error.message);
  return Array.from(
    new Set((data as { cafe_name: string | null }[]).map((r) => r.cafe_name as string))
  );
}

export async function updateLog(
  id: string,
  data: Partial<Omit<GreenTeaLog, "id" | "createdAt">>
): Promise<GreenTeaLog> {
  const { data: row, error } = await supabase
    .from(TABLE)
    .update(toRow(data))
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return fromRow(row as Row);
}

export async function deleteLog(id: string): Promise<void> {
  await supabase.from(TABLE).delete().eq("id", id);
}
