/* eslint-disable @next/next/no-img-element */
// Shows the uploaded food photo, or the emoji when there is none.
export function FoodImage({ src, emoji, alt, className = "h-14 w-14 rounded-xl text-3xl" }: { src?: string | null; emoji: string; alt: string; className?: string }) {
  if (src) return <img src={src} alt={alt} loading="lazy" className={`${className} shrink-0 bg-stone-100 object-cover`} />;
  return <span className={`${className} grid shrink-0 place-items-center bg-stone-100`} aria-hidden>{emoji}</span>;
}
