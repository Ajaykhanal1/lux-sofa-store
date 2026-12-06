"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Edit3 } from "lucide-react";

/** Inline-editable permalink row shared by the blog and page editors. */
export function SlugField({
  slug,
  urlPrefix,
  onChange,
}: {
  slug: string;
  urlPrefix: string;
  onChange: (slug: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  if (!slug) return null;

  const save = () => {
    onChange(value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
    setEditing(false);
  };

  return (
    <div className="mb-6 flex min-w-0 flex-wrap items-center gap-1 text-sm text-slate-500">
      <span>Permalink:</span>
      <span className="text-slate-400">{urlPrefix}</span>
      {editing ? (
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
              if (e.key === "Escape") setEditing(false);
            }}
            className="min-h-11 w-full rounded border border-indigo-500 px-2 py-1 text-sm outline-none sm:w-32"
          />
          <button type="button" onClick={save} className="flex h-11 w-11 items-center justify-center rounded text-green-600 hover:bg-green-50">
            <Check className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setEditing(true);
            setValue(slug);
          }}
          className="flex min-h-11 min-w-0 items-center break-all text-indigo-600 hover:text-indigo-700 hover:underline"
        >
          {slug}
          <Edit3 className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}
