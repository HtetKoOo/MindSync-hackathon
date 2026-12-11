"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Resizes the photo in the browser (max 900px, JPEG) and uploads it straight to Supabase Storage.
async function resize(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Could not read image"))), "image/jpeg", 0.82));
}

export function ImageUpload({ name, defaultUrl, emoji, id }: { name: string; defaultUrl?: string | null; emoji: string; id: string }) {
  const [url, setUrl] = useState(defaultUrl ?? "");
  const [status, setStatus] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setStatus("Please choose an image file.");
    setStatus("Uploading…");
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getClaims();
      const uid = data?.claims?.sub;
      if (!uid) throw new Error("Please sign in again.");
      const blob = await resize(file);
      const path = `${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error } = await supabase.storage.from("menu-images").upload(path, blob, { contentType: "image/jpeg", upsert: false });
      if (error) throw error;
      setUrl(supabase.storage.from("menu-images").getPublicUrl(path).data.publicUrl);
      setStatus("Photo uploaded. Remember to save.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-3">
      <input type="hidden" name={name} value={url} />
      {url ? (
        <img src={url} alt="Food photo preview" className="h-20 w-20 shrink-0 rounded-xl object-cover ring-1 ring-stone-200" />
      ) : (
        <span className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-stone-100 text-4xl" aria-hidden>{emoji}</span>
      )}
      <div className="space-y-1">
        <label htmlFor={id} className="btn-secondary cursor-pointer">📷 {url ? "Change photo" : "Upload photo"}</label>
        <input ref={input} id={id} type="file" accept="image/*" onChange={onPick} className="sr-only" />
        {url && (
          <button type="button" className="block text-xs font-semibold text-red-700 underline" onClick={() => { setUrl(""); setStatus("Photo removed. Remember to save."); }}>
            Remove photo
          </button>
        )}
        {status && <p className="text-xs text-stone-600" role="status">{status}</p>}
      </div>
    </div>
  );
}
