"use client";

import * as React from "react";
import Image from "next/image";
import { ImagePlus, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { GreenTeaLog } from "@/lib/types";

interface EditLogModalProps {
  open: boolean;
  log: GreenTeaLog | null;
  onClose: () => void;
  onSaved: (log: GreenTeaLog) => void;
}

type FormState = Pick<
  GreenTeaLog,
  "title" | "date" | "cafeName" | "location" | "price" | "option" | "tasteSummary" | "rawDiary"
>;

export function EditLogModal({ open, log, onClose, onSaved }: EditLogModalProps) {
  const [form, setForm] = React.useState<FormState | null>(null);
  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Re-seed the form whenever a new log is opened for editing.
  React.useEffect(() => {
    if (log) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- form must reset to the freshly opened log's values
      setForm({
        title: log.title,
        date: log.date,
        cafeName: log.cafeName,
        location: log.location,
        price: log.price,
        option: log.option,
        tasteSummary: log.tasteSummary,
        rawDiary: log.rawDiary,
      });
      setFile(null);
      setPreviewUrl(null);
      setError(null);
    }
  }, [log]);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  }

  async function handleSave() {
    if (!log || !form) return;
    setSaving(true);
    setError(null);
    try {
      let imageUrl = log.imageUrl;
      if (file) {
        const uploadForm = new FormData();
        uploadForm.append("file", file);
        const uploadRes = await fetch("/api/upload", { method: "POST", body: uploadForm });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadData.error || "이미지 업로드에 실패했습니다.");
        imageUrl = uploadData.url;
      }

      const res = await fetch(`/api/logs/${log.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, imageUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "수정에 실패했습니다.");

      onSaved(data.log);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "수정 중 오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  }

  if (!log || !form) return null;

  return (
    <Modal open={open} onClose={onClose} title="기록 수정">
      <div className="space-y-4">
        <div>
          <label
            htmlFor="edit-photo"
            className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-[15px] border border-dashed border-matcha-400 text-matcha-700 transition hover:bg-matcha-100"
          >
            <Image
              src={previewUrl ?? log.imageUrl}
              alt="그린티라떼 사진"
              width={400}
              height={400}
              className="h-full w-full object-cover"
              unoptimized
            />
          </label>
          <input
            id="edit-photo"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <p className="eyebrow mt-2 flex items-center gap-1">
            <ImagePlus size={12} /> 사진을 눌러 교체
          </p>
        </div>

        <Field label="제목">
          <Input value={form.title} onChange={(e) => updateField("title", e.target.value)} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="날짜">
            <Input
              type="date"
              value={form.date}
              onChange={(e) => updateField("date", e.target.value)}
            />
          </Field>
          <Field label="카페명">
            <Input
              value={form.cafeName ?? ""}
              placeholder="예: 스타벅스"
              onChange={(e) => updateField("cafeName", e.target.value || null)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="위치">
            <Input
              value={form.location ?? ""}
              placeholder="예: 성수동"
              onChange={(e) => updateField("location", e.target.value || null)}
            />
          </Field>
          <Field label="가격(원)">
            <Input
              type="number"
              value={form.price ?? ""}
              onChange={(e) =>
                updateField("price", e.target.value ? Number(e.target.value) : null)
              }
            />
          </Field>
        </div>

        <Field label="옵션">
          <Input
            value={form.option ?? ""}
            placeholder="예: 샷 추가"
            onChange={(e) => updateField("option", e.target.value || null)}
          />
        </Field>

        <Field label="한줄 맛평가">
          <Textarea
            rows={2}
            value={form.tasteSummary}
            onChange={(e) => updateField("tasteSummary", e.target.value)}
          />
        </Field>

        <Field label="솔직한 일기">
          <Textarea
            rows={4}
            value={form.rawDiary}
            onChange={(e) => updateField("rawDiary", e.target.value)}
          />
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button className="w-full" size="lg" onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Loader2 size={18} className="animate-spin" /> 저장 중...
            </>
          ) : (
            "수정 내용 저장하기"
          )}
        </Button>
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
