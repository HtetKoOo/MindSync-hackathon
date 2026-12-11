import Link from "next/link";
import { getProfile } from "@/lib/auth";
import { CartLink } from "./CartLink";
import { NavLink } from "./NavLink";

export async function Header() {
  const profile = await getProfile();
  const role = profile?.role;

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-1 px-3 py-2.5 sm:gap-2 sm:px-4">
        <Link href={role === "shop" ? "/shop" : "/"} className="mr-auto flex min-w-0 items-center gap-2" aria-label="KBU-Canteen home">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-500 text-lg" aria-hidden>🍜</span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-base font-extrabold tracking-tight">KBU-Canteen</span>
            <span className="hidden text-[11px] text-stone-500 sm:block">โรงอาหาร · Order ahead</span>
          </span>
        </Link>

        <nav className="flex items-center gap-0.5 text-sm sm:gap-1" aria-label="Main">
          {role === "admin" && <NavLink href="/admin" icon="⚙️" label="Admin" />}
          {role === "shop" ? (
            <>
              <NavLink href="/shop" icon="🔔" label="Orders" exact />
              <NavLink href="/shop/menu" icon="🍽️" label="Menu" />
              <NavLink href="/shop/reviews" icon="⭐" label="Reviews" />
            </>
          ) : (
            <>
              {profile && <NavLink href="/orders" icon="🧾" label="Orders" />}
              <CartLink />
            </>
          )}
          {profile ? (
            <Link href="/profile" className="ml-1 flex items-center gap-1.5 rounded-xl px-1.5 py-1.5 font-semibold hover:bg-stone-100" aria-label="My profile">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700" aria-hidden>
                {(profile.full_name ?? profile.email ?? "?").trim().charAt(0).toUpperCase()}
              </span>
              <span className="hidden max-w-24 truncate md:inline">{profile.full_name}</span>
            </Link>
          ) : (
            <Link href="/login" className="btn-primary ml-1 !px-3 !py-2">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
