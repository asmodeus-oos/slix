"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { AuAlert } from "@/components/auth/alert";

/* AuDocUpload — file picker with client-side preview, format gate and
   size-limit copy. Images preview inline; PDFs get an attached-file meta. */

const prettyTypes: Record<string, string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "application/pdf": "PDF",
};

export function AuDocUpload({
  id,
  label,
  hint,
  accept = "image/jpeg,image/png,application/pdf",
  maxSizeMb = 8,
  required = false,
}: {
  id: string;
  label: string;
  hint: string;
  accept?: string;
  maxSizeMb?: number;
  required?: boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /* Revoke the previous object URL whenever a new preview is set (or on unmount). */
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function prettyAccept(): string {
    return accept
      .split(",")
      .map((t) => prettyTypes[t.trim()] ?? t.trim())
      .join(", ");
  }

  function pick(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (!f) {
      setFile(null);
      setPreview(null);
      return;
    }
    const okType = accept.split(",").map((t) => t.trim()).includes(f.type);
    if (!okType) {
      setError(`This format is not accepted — use ${prettyAccept()}. A phone screenshot or re-export usually works.`);
      setFile(null);
      setPreview(null);
      return;
    }
    if (f.size > maxSizeMb * 1024 * 1024) {
      setError(`File is too large — the limit is ${maxSizeMb} MB. Export at a smaller size and re-upload.`);
      setFile(null);
      setPreview(null);
      return;
    }
    setError(null);
    setFile(f);
    setPreview(f.type.startsWith("image/") ? URL.createObjectURL(f) : null);
  }

  const sizeKb = file ? Math.round(file.size / 1024) : 0;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-ink-soft">
        {label}
        {required ? null : <span aria-hidden> (optional)</span>}
      </label>
      {error ? null : hint ? (
        <p id={`${id}-hint`} className="text-2xs text-ink-faint">
          {hint}
        </p>
      ) : null}
      <label
        htmlFor={id}
        className="group flex cursor-pointer flex-col items-center gap-2 rounded-tile-md border-2 border-dashed border-line bg-card-muted px-6 py-6 text-center transition-colors duration-150 hover:border-accent/50 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-accent has-[input:focus-visible]:ring-offset-2 has-[input:focus-visible]:ring-offset-canvas"
      >
        <input id={id} type="file" accept={accept} onChange={pick} className="sr-only" />
        {preview ? (
          /* Blob object-URL preview — next/image cannot optimize blob: URLs,
             a plain img is the correct primitive for client-side uploads. */
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt={`Preview of the uploaded ${label.toLowerCase()}`}
            className="h-40 w-full rounded-tile-md object-cover"
          />
        ) : (
          <span aria-hidden className="flex size-12 items-center justify-center rounded-tile-md bg-card">
            <svg viewBox="0 0 24 24" className="size-6 text-ink-faint" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M6 2h9l4 4v16H6z" strokeLinejoin="round" />
              <path d="M15 2v4h4" strokeLinejoin="round" />
            </svg>
          </span>
        )}
        <span className="text-sm font-semibold text-ink group-hover:text-accent">
          {file ? "Replace file" : "Choose a file"}
        </span>
        {file ? (
          <span className="tnum text-2xs text-ink-faint">
            {file.name} · {sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`}
          </span>
        ) : (
          <span className="tnum text-2xs text-ink-faint">
            {prettyAccept()} · up to {maxSizeMb} MB · all four corners and every text line visible
          </span>
        )}
      </label>
      {error && (
        <AuAlert tone="danger" title="Upload blocked">
          {error}
          <span className="block">Nothing kept — rejected files are dropped immediately in this demo.</span>
        </AuAlert>
      )}
      {file && !error && (
        <p role="status" className="text-2xs text-ink-faint">
          Attached — staged locally only; the real submission happens server-side.
        </p>
      )}
    </div>
  );
}
