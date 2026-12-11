import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md space-y-3 pt-10 text-center">
      <p className="text-6xl" aria-hidden>🍽️</p>
      <h1 className="text-xl font-bold">Page not found</h1>
      <Link href="/" className="btn-primary">Back to shops</Link>
    </div>
  );
}
