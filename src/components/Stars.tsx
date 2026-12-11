export function Stars({ value, count, size = "sm" }: { value: number | null | undefined; count?: number; size?: "sm" | "lg" }) {
  const v = value ? Number(value) : 0;
  const text = size === "lg" ? "text-lg" : "text-sm";
  return (
    <span className={`inline-flex items-center gap-1 ${text}`} aria-label={v ? `Rated ${v} out of 5${count !== undefined ? ` from ${count} reviews` : ""}` : "No ratings yet"}>
      <span className="text-amber-500" aria-hidden>★</span>
      <span className="font-semibold">{v ? v.toFixed(1) : "New"}</span>
      {count !== undefined && count > 0 && <span className="text-stone-500">({count})</span>}
    </span>
  );
}
