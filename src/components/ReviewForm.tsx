"use client";

import { useActionState, useState } from "react";
import { submitReview, type ActionResult } from "@/app/actions";

type Props = {
  target: "shop" | "item";
  targetId: string;
  path: string;
  existing?: { rating: number; comment: string | null; is_anonymous?: boolean } | null;
};

export function ReviewForm({ target, targetId, path, existing }: Props) {
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [anonymous, setAnonymous] = useState(existing?.is_anonymous ?? false);
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(submitReview, null);

  return (
    <form action={action} className="card space-y-3 p-4">
      <input type="hidden" name="target" value={target} />
      <input type="hidden" name="targetId" value={targetId} />
      <input type="hidden" name="path" value={path} />
      <input type="hidden" name="rating" value={rating} />
      <p className="text-sm font-semibold">{existing ? "Update your review" : "Write a review"}</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className={`text-3xl leading-none transition ${(hover || rating) >= n ? "text-amber-500" : "text-stone-300"}`}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => setRating(n)}
          >
            ★
          </button>
        ))}
      </div>
      <label className="sr-only" htmlFor={`comment-${targetId}`}>Comment</label>
      <textarea
        id={`comment-${targetId}`}
        name="comment"
        rows={2}
        maxLength={500}
        defaultValue={existing?.comment ?? ""}
        className="input"
        placeholder="How was it? (optional)"
      />
      <label className={`flex cursor-pointer items-start gap-2 rounded-xl p-2.5 text-sm ring-1 transition ${anonymous ? "bg-stone-100 ring-stone-400" : "ring-stone-200"}`}>
        <input type="checkbox" name="anonymous" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-500" />
        <span>
          <span className="font-semibold">🕶️ Post anonymously</span>
          <span className="block text-xs text-stone-600">
            {rating > 0 && rating <= 2 && !anonymous ? "Writing a bad review? You can hide your name." : "Your name will be hidden from the shop and other students."}
          </span>
        </span>
      </label>
      {state && <p className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`} role="status">{state.message}</p>}
      <button className="btn-primary" disabled={pending || rating === 0}>
        {pending ? "Saving…" : existing ? "Update review" : "Post review"}
      </button>
    </form>
  );
}
