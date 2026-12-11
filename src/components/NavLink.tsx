"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, icon, label, exact }: { href: string; icon: string; label: string; exact?: boolean }) {
  const path = usePathname();
  const active = path === href || (!exact && href !== "/" && path.startsWith(href + "/"));
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={label}
      className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 font-semibold transition sm:px-3 ${active ? "bg-white/25 ring-1 ring-white/40" : "hover:bg-white/15"}`}
    >
      <span aria-hidden>{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
