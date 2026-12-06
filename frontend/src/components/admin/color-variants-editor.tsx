"use client";

import { useRef, useState } from "react";
import { adminApi } from "@/lib/admin-api";

export interface ColorVariant {
  value: string;
  color: string | null;
  price: string;
  image: string;
}

interface Props {
  variants: ColorVariant[];
  palette: { value: string; color?: string | null }[];
  onChange: (variants: ColorVariant[]) => void;
}

export default function ColorVariantsEditor({ variants, palette, onChange }: Props) {
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTarget = useRef<string | null>(null);

  const available = palette.filter((p) => !variants.some((v) => v.value === p.value));

  const update = (value: string, patch: Partial<ColorVariant>) =>
    onChange(variants.map((v) => (v.value === value ? { ...v, ...patch } : v)));

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = uploadTarget.current;
    e.target.value = "";
    if (!file || !target) return;
    setUploadingFor(target);
    try {
      const formData = new FormData();
      formData.append("files[]", file);
      const result = await adminApi.postFormData<{ url?: string }[]>("/admin/media/multiple", formData);
      const url = (Array.isArray(result) ? result : [])[0]?.url;
      if (url) update(target, { image: url });
    } catch (err) {
      console.error("Color image upload failed:", err);
    } finally {
      setUploadingFor(null);
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />

      {variants.length === 0 ? (
        <p className="text-sm text-slate-400 py-2">
          No colors yet. Add the colors this product comes in.
        </p>
      ) : (
        variants.map((variant) => (
          <div
            key={variant.value}
            className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-3"
          >
            <span
              className="w-9 h-9 rounded-lg border border-slate-200 shrink-0"
              style={{ backgroundColor: variant.color || "#cccccc" }}
            />
            <span className="text-sm font-medium text-slate-700 w-24 truncate">{variant.value}</span>

            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-500">Price</label>
              <input
                type="number"
                min="0"
                step="1"
                value={variant.price}
                onChange={(e) => update(variant.value, { price: e.target.value })}
                placeholder="Same as product"
                className="w-32 px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {variant.image && (
                <img
                  src={variant.image}
                  alt={variant.value}
                  className="w-12 h-12 rounded-lg border border-slate-200 object-cover"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  uploadTarget.current = variant.value;
                  fileInputRef.current?.click();
                }}
                disabled={uploadingFor === variant.value}
                className="min-h-11 px-3 py-2 text-xs border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 disabled:opacity-50"
              >
                {uploadingFor === variant.value ? "Uploading..." : variant.image ? "Replace image" : "Upload image"}
              </button>
              <button
                type="button"
                onClick={() => onChange(variants.filter((v) => v.value !== variant.value))}
                className="h-11 w-11 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                title="Remove color"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        ))
      )}

      {available.length > 0 && (
        <select
          value=""
          onChange={(e) => {
            if (!e.target.value) return;
            const picked = palette.find((p) => p.value === e.target.value);
            onChange([
              ...variants,
              { value: e.target.value, color: picked?.color ?? null, price: "", image: "" },
            ]);
          }}
          className="min-h-11 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white w-full max-w-xs"
        >
          <option value="">Add a color...</option>
          {available.map((p) => (
            <option key={p.value} value={p.value}>{p.value}</option>
          ))}
        </select>
      )}
    </div>
  );
}
