"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { icons, type IconName } from "./Icons";

export function NavLink({ href, icon, label, exact }: { href: string; icon: IconName; label: string; exact?: boolean }) {
  const path = usePathname();
  const active = path === href || (!exact && href !== "/" && path.startsWith(href + "/"));
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={label}
      className={`flex h-10 items-center gap-2 rounded-full px-2.5 font-semibold ring-1 transition sm:px-3.5 ${
        active ? "bg-white text-brand-700 ring-white shadow-sm" : "bg-white/15 text-white ring-white/35 hover:bg-white/25"
      }`}
    >
      {icons[icon]}
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
