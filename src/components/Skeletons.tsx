// Placeholders shown instantly while a page loads, so navigation feels immediate.
const bar = "rounded bg-stone-200";

export function ListSkeleton({ rows = 4, header = true }: { rows?: number; header?: boolean }) {
  return (
    <div className="animate-pulse space-y-5" aria-busy="true" aria-label="Loading">
      {header && (
        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
          <div className="h-20 w-20 rounded-3xl bg-stone-200" />
          <div className="flex-1 space-y-2">
            <div className={`h-6 w-1/2 ${bar}`} />
            <div className={`h-4 w-1/3 ${bar}`} />
            <div className={`h-4 w-2/3 ${bar}`} />
          </div>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-stone-200">
            <div className="h-16 w-16 rounded-xl bg-stone-200" />
            <div className="flex-1 space-y-2">
              <div className={`h-4 w-2/3 ${bar}`} />
              <div className={`h-3 w-1/2 ${bar}`} />
            </div>
            <div className="h-9 w-16 rounded-xl bg-stone-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardsSkeleton({ cards = 2 }: { cards?: number }) {
  return (
    <div className="mx-auto max-w-2xl animate-pulse space-y-4" aria-busy="true" aria-label="Loading">
      <div className={`h-8 w-40 ${bar}`} />
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i} className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-stone-200">
          <div className={`h-4 w-1/3 ${bar}`} />
          <div className="h-1.5 rounded-full bg-stone-200" />
          <div className={`h-4 w-2/3 ${bar}`} />
          <div className={`h-4 w-1/2 ${bar}`} />
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-busy="true" aria-label="Loading">
      <div className={`h-4 w-24 ${bar}`} />
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
        <div className="h-56 bg-stone-200" />
        <div className="space-y-3 p-5">
          <div className={`h-7 w-1/2 ${bar}`} />
          <div className={`h-5 w-1/3 ${bar}`} />
          <div className="h-10 w-28 rounded-xl bg-stone-200" />
        </div>
      </div>
    </div>
  );
}
