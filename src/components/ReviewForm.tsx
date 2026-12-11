"use client";

import { useActionState, useState } from "react";
import { submitReview, type ActionResult } from "@/app/actions";

type Props = {
  target: "shop" | "item";
  targetId: string;
  path: string;
  existing?: { rating: number; comment: string | null } | null;
};

export function ReviewForm({ target, targetId, path, existing }: Props) {
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);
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
      {state && <p className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`} role="status">{state.message}</p>}
      <button className="btn-primary" disabled={pending || rating === 0}>
        {pending ? "Saving…" : existing ? "Update review" : "Post review"}
      </button>
    </form>
  );
}
