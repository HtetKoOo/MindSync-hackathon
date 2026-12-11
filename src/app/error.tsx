"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md space-y-3 pt-10 text-center">
      <p className="text-6xl" aria-hidden>🍜</p>
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <p className="text-sm text-stone-600">Please check your internet connection and try again.</p>
      <button onClick={reset} className="btn-primary">Try again</button>
    </div>
  );
}
