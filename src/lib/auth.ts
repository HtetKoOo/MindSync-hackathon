import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Role } from "@/lib/types";

// One auth check + one profile query per request, shared by the header and the page.
// getClaims() verifies the JWT locally (signing keys) instead of calling the Auth server every time.
export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", userId).single();
  return (profile as Profile) ?? null;
});

export async function requireRole(roles: Role[], next = "/"): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!roles.includes(profile.role)) redirect("/");
  return profile;
}

// Shop owners only manage their own shop: send them to the dashboard from customer pages.
export async function redirectShopOwner() {
  const profile = await getProfile();
  if (profile?.role === "shop") redirect("/shop");
  return profile;
}

export function homeFor(role: Role) {
  return role === "admin" ? "/admin" : role === "shop" ? "/shop" : "/";
}
