import type { Review } from "@/lib/types";
import { dateTimeBkk } from "@/lib/format";

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return <p className="text-sm text-stone-500">No reviews yet. Be the first!</p>;
  return (
    <ul className="space-y-3">
      {reviews.map((r) => (
        <li key={r.id} className="card p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">{r.is_anonymous ? "🕶️ Anonymous" : r.reviewer_name ?? "Student"}</span>
            <span className="text-amber-500" aria-label={`${r.rating} out of 5`}>
              {"★".repeat(r.rating)}
              <span className="text-stone-300">{"★".repeat(5 - r.rating)}</span>
            </span>
          </div>
          {r.comment && <p className="mt-1 text-sm text-stone-700">{r.comment}</p>}
          <p className="mt-1 text-xs text-stone-500">{dateTimeBkk(r.created_at)}</p>
        </li>
      ))}
    </ul>
  );
}
