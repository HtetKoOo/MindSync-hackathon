import Link from "next/link";
import { getProfile } from "@/lib/auth";
import { CartLink } from "./CartLink";
import { NavLink } from "./NavLink";

export async function Header() {
  const profile = await getProfile();
  const role = profile?.role;

  return (
    <header className="sticky top-0 z-20 border-b-[3px] border-kbu-amber bg-gradient-to-r from-[#e2531f] via-brand-500 to-[#f0883c] text-white shadow-md">
      <div className="mx-auto flex w-full max-w-[1800px] items-center gap-1 px-3 py-2.5 sm:gap-2 sm:px-6 lg:px-10">
        <Link href={role === "shop" ? "/shop" : "/"} className="mr-auto flex min-w-0 items-center gap-2" aria-label="KBU-Canteen home">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/20 text-lg ring-1 ring-white/40" aria-hidden>🍜</span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-base font-extrabold tracking-tight">KBU-Canteen</span>
            <span className="hidden text-[11px] text-white/85 sm:block">โรงอาหาร มหาวิทยาลัยเกษมบัณฑิต · Order ahead</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1.5 text-sm sm:gap-2" aria-label="Main">
          {role === "admin" && <NavLink href="/admin" icon="gear" label="Admin" />}
          {role === "shop" ? (
            <>
              <NavLink href="/shop" icon="bell" label="Orders" exact />
              <NavLink href="/shop/menu" icon="utensils" label="Menu" />
              <NavLink href="/shop/reviews" icon="star" label="Reviews" />
            </>
          ) : (
            <>
              {profile && <NavLink href="/orders" icon="receipt" label="Orders" />}
              <CartLink />
            </>
          )}
          {profile ? (
            <Link href="/profile" className="ml-1 flex items-center gap-1.5 rounded-xl px-1.5 py-1.5 font-semibold hover:bg-white/15" aria-label="My profile">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-sm font-bold text-brand-700 shadow-sm ring-2 ring-white/60" aria-hidden>
                {(profile.full_name ?? profile.email ?? "?").trim().charAt(0).toUpperCase()}
              </span>
              <span className="hidden max-w-24 truncate md:inline">{profile.full_name}</span>
            </Link>
          ) : (
            <Link href="/login" className="btn ml-1 bg-white !px-3 !py-2 text-brand-700 hover:bg-brand-50">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
