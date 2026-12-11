"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile, homeFor } from "@/lib/auth";
import type { OrderStatus, OrderType, Role } from "@/lib/types";
import { isValidPromptPayId } from "@/lib/promptpay";

export type ActionResult = { ok: boolean; message: string; id?: string };

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

// ---------- Auth ----------

export async function signIn(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: str(fd, "email"), password: str(fd, "password") });
  if (error) return { ok: false, message: error.message };
  const profile = await getProfile();
  const next = str(fd, "next");
  redirect(next && next.startsWith("/") ? next : homeFor(profile?.role ?? "user"));
}

export async function signUp(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const fullName = str(fd, "full_name");
  const email = str(fd, "email");
  const password = str(fd, "password");
  if (!fullName) return { ok: false, message: "Please enter your name." };
  if (password.length < 6) return { ok: false, message: "Password must be at least 6 characters." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
  if (error) return { ok: false, message: error.message };
  if (!data.session) return { ok: true, message: "Account created. Check your email to confirm, then sign in." };
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// ---------- Reviews ----------

export async function submitReview(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const profile = await getProfile();
  if (!profile) return { ok: false, message: "Please sign in to write a review." };

  const rating = Number(fd.get("rating"));
  if (!(rating >= 1 && rating <= 5)) return { ok: false, message: "Please choose 1 to 5 stars." };

  const target = str(fd, "target");
  const targetId = str(fd, "targetId");
  const comment = str(fd, "comment").slice(0, 500) || null;
  const supabase = await createClient();

  const anonymous = fd.get("anonymous") === "on";
  const row = { user_id: profile.id, reviewer_name: anonymous ? null : profile.full_name, is_anonymous: anonymous, rating, comment };
  const { error } =
    target === "shop"
      ? await supabase.from("shop_reviews").upsert({ ...row, shop_id: targetId }, { onConflict: "shop_id,user_id" })
      : await supabase.from("item_reviews").upsert({ ...row, menu_item_id: targetId }, { onConflict: "menu_item_id,user_id" });

  if (error) return { ok: false, message: error.message };
  revalidatePath(str(fd, "path") || "/");
  return { ok: true, message: "Thanks! Your review is saved." };
}

export async function deleteReview(fd: FormData) {
  const supabase = await createClient();
  const table = str(fd, "target") === "shop" ? "shop_reviews" : "item_reviews";
  await supabase.from(table).delete().eq("id", str(fd, "id"));
  revalidatePath(str(fd, "path") || "/");
}

// ---------- Orders ----------

export async function placeOrder(input: {
  shopId: string;
  type: OrderType;
  pickup: string;
  dorm: string;
  phone: string;
  note: string;
  items: { menu_item_id: string; quantity: number }[];
}): Promise<ActionResult> {
  const profile = await getProfile();
  if (!profile) return { ok: false, message: "Please sign in to place an order." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("place_order", {
    p_shop_id: input.shopId,
    p_type: input.type,
    p_pickup: input.pickup,
    p_dorm: input.dorm,
    p_note: input.note,
    p_phone: input.phone,
    p_items: input.items,
  });
  if (error) return { ok: false, message: error.message };

  if (input.type === "delivery" && input.dorm && input.dorm !== profile.dorm) {
    await supabase.from("profiles").update({ dorm: input.dorm }).eq("id", profile.id);
  }
  if (input.phone && input.phone !== profile.phone) {
    await supabase.from("profiles").update({ phone: input.phone }).eq("id", profile.id);
  }
  revalidatePath("/orders");
  return { ok: true, message: "Order placed!", id: data as string };
}

export async function claimPayment(fd: FormData) {
  const supabase = await createClient();
  await supabase.rpc("claim_payment", { p_order_id: str(fd, "id") });
  revalidatePath("/orders");
  revalidatePath("/shop");
}

export async function confirmPayment(fd: FormData) {
  const supabase = await createClient();
  await supabase.rpc("confirm_payment", { p_order_id: str(fd, "id"), p_received: str(fd, "received") === "true" });
  revalidatePath("/shop");
  revalidatePath("/orders");
}

export async function setOrderStatus(fd: FormData) {
  const supabase = await createClient();
  await supabase.rpc("set_order_status", { p_order_id: str(fd, "id"), p_status: str(fd, "status") as OrderStatus });
  revalidatePath("/shop");
  revalidatePath("/orders");
}

// ---------- Shop owner ----------

async function myShopId() {
  const profile = await getProfile();
  if (!profile) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("shops").select("id").eq("owner_id", profile.id).limit(1).maybeSingle();
  return data?.id as string | undefined;
}

export async function updateShop(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const shopId = await myShopId();
  if (!shopId) return { ok: false, message: "No shop is linked to your account." };
  const promptpay = str(fd, "promptpay_id").replace(/[^0-9]/g, "");
  if (promptpay && !isValidPromptPayId(promptpay)) {
    return { ok: false, message: "PromptPay must be a 10-digit phone number or 13-digit ID number." };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("shops")
    .update({
      promptpay_id: promptpay || null,
      name_th: str(fd, "name_th"),
      name_en: str(fd, "name_en"),
      description: str(fd, "description") || null,
      emoji: str(fd, "emoji") || "🍜",
      image_url: str(fd, "image_url") || null,
      location: str(fd, "location") || null,
      phone: str(fd, "phone") || null,
      open_time: str(fd, "open_time") || null,
      close_time: str(fd, "close_time") || null,
      open_days: fd.getAll("open_days").map(Number).filter((d) => d >= 0 && d <= 6),
    })
    .eq("id", shopId);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/shop");
  revalidatePath("/");
  return { ok: true, message: "Shop details saved." };
}

export async function updateProfile(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const profile = await getProfile();
  if (!profile) return { ok: false, message: "Please sign in." };
  const fullName = str(fd, "full_name");
  if (!fullName) return { ok: false, message: "Please enter your name." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, phone: str(fd, "phone") || null, dorm: str(fd, "dorm") || null })
    .eq("id", profile.id);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/profile");
  return { ok: true, message: "Profile saved." };
}

export async function toggleShopFlag(fd: FormData) {
  const shopId = await myShopId();
  if (!shopId) return;
  const field = str(fd, "field");
  if (field !== "is_open" && field !== "delivery_available") return;
  const supabase = await createClient();
  const value = str(fd, "value") === "true";
  if (field === "is_open" && value) {
    const { data } = await supabase.from("shops").select("promptpay_id").eq("id", shopId).single();
    if (!data?.promptpay_id) return; // cannot open without PromptPay
  }
  await supabase.from("shops").update({ [field]: value }).eq("id", shopId);
  revalidatePath("/shop");
  revalidatePath("/");
}

export async function saveMenuItem(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const shopId = await myShopId();
  if (!shopId) return { ok: false, message: "No shop is linked to your account." };
  const name_th = str(fd, "name_th");
  const name_en = str(fd, "name_en");
  const price = Number(fd.get("price"));
  if (!name_th || !name_en) return { ok: false, message: "Please enter the Thai and English names." };
  if (!(price >= 0)) return { ok: false, message: "Please enter a valid price." };

  const row = {
    shop_id: shopId,
    name_th,
    name_en,
    price,
    emoji: str(fd, "emoji") || "🍛",
    image_url: str(fd, "image_url") || null,
    category: str(fd, "category") || null,
    description: str(fd, "description") || null,
  };
  const supabase = await createClient();
  const id = str(fd, "id");
  const { error } = id
    ? await supabase.from("menu_items").update(row).eq("id", id)
    : await supabase.from("menu_items").insert(row);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/shop/menu");
  revalidatePath(`/shops/${shopId}`);
  return { ok: true, message: id ? "Menu item updated." : "Menu item added." };
}

export async function toggleItemAvailable(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("menu_items").update({ is_available: str(fd, "value") === "true" }).eq("id", str(fd, "id"));
  revalidatePath("/shop/menu");
  revalidatePath("/shop");
}

export async function deleteMenuItem(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("menu_items").delete().eq("id", str(fd, "id"));
  revalidatePath("/shop/menu");
}

// ---------- Admin ----------

export async function createShop(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const name_th = str(fd, "name_th");
  const name_en = str(fd, "name_en");
  if (!name_th || !name_en) return { ok: false, message: "Please enter the Thai and English names." };
  const { data, error } = await supabase
    .from("shops")
    .insert({ name_th, name_en, emoji: str(fd, "emoji") || "🍜", location: str(fd, "location") || null })
    .select("id")
    .single();
  if (error) return { ok: false, message: error.message };

  const ownerEmail = str(fd, "owner_email");
  if (ownerEmail) {
    const { error: e2 } = await supabase.rpc("admin_assign_owner", { p_shop_id: data.id, p_email: ownerEmail });
    if (e2) {
      revalidatePath("/admin");
      return { ok: false, message: `Shop created, but owner not set: ${e2.message}` };
    }
  }
  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true, message: "Shop created." };
}

export async function assignOwner(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_assign_owner", { p_shop_id: str(fd, "shop_id"), p_email: str(fd, "email") });
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin");
  return { ok: true, message: "Owner updated." };
}

export async function toggleShopActive(fd: FormData) {
  const supabase = await createClient();
  await supabase.from("shops").update({ is_active: str(fd, "value") === "true" }).eq("id", str(fd, "id"));
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function setRole(fd: FormData) {
  const supabase = await createClient();
  await supabase.rpc("admin_set_role", { p_user_id: str(fd, "id"), p_role: str(fd, "role") as Role });
  revalidatePath("/admin");
}
