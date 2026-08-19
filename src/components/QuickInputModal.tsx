"use client";

import * as React from "react";
import Image from "next/image";
import { ImagePlus, Sparkles, Loader2, RotateCcw } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { GreenTeaLog, ParsedLogFields } from "@/lib/types";

interface QuickInputModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (log: GreenTeaLog) => void;
}

export function QuickInputModal({ open, onClose, onCreated }: QuickInputModalProps) {
  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [rawText, setRawText] = React.useState("");
  const [parsed, setParsed] = React.useState<ParsedLogFields | null>(null);
  const [parsing, setParsing] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  function reset() {
    setFile(null);
    setPreviewUrl(null);
    setRawText("");
    setParsed(null);
    setError(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  }

  async function handleParse() {
    if (!file) {
      setError("먼저 오늘 마신 그린티라떼 사진을 올려주세요.");
      return;
    }
    if (!rawText.trim()) {
      setError("오늘의 기록을 편하게 적어주세요.");
      return;
    }
    setError(null);
    setParsing(true);
    try {
      const res = await fetch("/api/parse-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: rawText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "분석에 실패했습니다.");
      setParsed(data.parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "분석 중 오류가 발생했습니다.");
    } finally {
      setParsing(false);
    }
  }

  async function handleSave() {
    if (!file || !parsed) return;
    setSaving(true);
    setError(null);
    try {
      const uploadForm = new FormData();
      uploadForm.append("file", file);
      const uploadRes = await fetch("/api/upload", { method: "POST", body: uploadForm });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error || "이미지 업로드에 실패했습니다.");

      const logRes = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed, imageUrl: uploadData.url }),
      });
      const logData = await logRes.json();
      if (!logRes.ok) throw new Error(logData.error || "기록 저장에 실패했습니다.");

      onCreated(logData.log);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장 중 오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  }

  function updateParsedField<K extends keyof ParsedLogFields>(key: K, value: ParsedLogFields[K]) {
    setParsed((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  return (
    <Modal open={open} onClose={handleClose} title="오늘의 그린티라떼 기록">
      <div className="space-y-4">
        {/* Photo upload */}
        <div>
          <label
            htmlFor="greentea-photo"
            className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-[15px] border border-dashed border-matcha-400 text-matcha-700 transition hover:bg-matcha-100"
          >
            {previewUrl ? (
              <Image
                src={previewUrl}
                alt="업로드한 그린티라떼 사진"
                width={400}
                height={400}
                className="h-full w-full object-cover"
                unoptimized
              />
            ) : (
              <>
                <ImagePlus size={32} />
                <span className="text-sm font-medium">사진을 올려주세요 (필수)</span>
              </>
            )}
          </label>
          <input
            id="greentea-photo"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* Raw text */}
        <div>
          <Textarea
            rows={4}
            placeholder="오늘 마신 그린티라떼에 대해 편하게 적어보세요 (날짜/카페/맛/잡담 등)"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            disabled={!!parsed}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        {!parsed ? (
          <Button className="w-full" size="lg" onClick={handleParse} disabled={parsing}>
            {parsing ? (
              <>
                <Loader2 size={18} className="animate-spin" /> 분석 중...
              </>
            ) : (
              <>
                <Sparkles size={18} /> AI로 기록하기
              </>
            )}
          </Button>
        ) : (
          <div className="space-y-3 rounded-[15px] border border-border p-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <p className="eyebrow">AI가 정리한 기록 (수정 가능)</p>
              <button
                type="button"
                onClick={() => setParsed(null)}
                className="font-label flex items-center gap-1 text-xs uppercase tracking-[0.04em] text-matcha-700 hover:underline"
              >
                <RotateCcw size={12} /> 다시 분석
              </button>
            </div>

            <Field label="제목">
              <Input
                value={parsed.title}
                onChange={(e) => updateParsedField("title", e.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="날짜">
                <Input
                  type="date"
                  value={parsed.date}
                  onChange={(e) => updateParsedField("date", e.target.value)}
                />
              </Field>
              <Field label="주차">
                <Input value={parsed.week} readOnly className="bg-matcha-100 text-matcha-700" />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="카페명">
                <Input
                  value={parsed.cafeName ?? ""}
                  placeholder="예: 스타벅스"
                  onChange={(e) => updateParsedField("cafeName", e.target.value || null)}
                />
              </Field>
              <Field label="위치">
                <Input
                  value={parsed.location ?? ""}
                  placeholder="예: 성수동"
                  onChange={(e) => updateParsedField("location", e.target.value || null)}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="가격(원)">
                <Input
                  type="number"
                  value={parsed.price ?? ""}
                  onChange={(e) =>
                    updateParsedField("price", e.target.value ? Number(e.target.value) : null)
                  }
                />
              </Field>
              <Field label="옵션">
                <Input
                  value={parsed.option ?? ""}
                  placeholder="예: 샷 추가"
                  onChange={(e) => updateParsedField("option", e.target.value || null)}
                />
              </Field>
            </div>
            <Field label="한줄 맛평가">
              <Textarea
                rows={2}
                value={parsed.tasteSummary}
                onChange={(e) => updateParsedField("tasteSummary", e.target.value)}
              />
            </Field>

            <Button className="w-full" size="lg" onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> 저장 중...
                </>
              ) : (
                "아카이브에 저장하기"
              )}
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow mb-1 block">{label}</span>
      {children}
    </label>
  );
}
