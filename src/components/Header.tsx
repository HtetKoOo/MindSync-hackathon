import Link from "next/link";
import { getProfile } from "@/lib/auth";
import { signOut } from "@/app/actions";
import { CartLink } from "./CartLink";

export async function Header() {
  const profile = await getProfile();
  const role = profile?.role;

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3">
        <Link href="/" className="mr-auto flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 text-lg" aria-hidden>🍜</span>
          <span className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight">KBU-Canteen</span>
            <span className="block text-[11px] text-stone-500">โรงอาหาร · Order ahead</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          {role === "admin" && <Link href="/admin" className="rounded-xl px-3 py-2 font-semibold hover:bg-stone-100">Admin</Link>}
          {role === "shop" && <Link href="/shop" className="rounded-xl px-3 py-2 font-semibold hover:bg-stone-100">My shop</Link>}
          {profile && <Link href="/orders" className="rounded-xl px-3 py-2 font-semibold hover:bg-stone-100">Orders</Link>}
          {profile && (
            <Link href="/profile" className="flex items-center gap-1.5 rounded-xl px-2 py-2 font-semibold hover:bg-stone-100" aria-label="My profile">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700" aria-hidden>
                {(profile.full_name ?? profile.email ?? "?").trim().charAt(0).toUpperCase()}
              </span>
              <span className="hidden max-w-24 truncate sm:inline">{profile.full_name}</span>
            </Link>
          )}
          <CartLink />
          {profile ? (
            <form action={signOut}>
              <button className="rounded-xl px-3 py-2 font-semibold text-stone-600 hover:bg-stone-100" title={profile.email ?? ""}>
                Sign out
              </button>
            </form>
          ) : (
            <Link href="/login" className="btn-primary !py-2">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
