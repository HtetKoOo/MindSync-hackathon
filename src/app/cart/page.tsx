import { redirectShopOwner } from "@/lib/auth";
import { CartView } from "./CartView";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const profile = await redirectShopOwner();
  return (
    <CartView
      signedIn={!!profile}
      defaults={{ dorm: profile?.dorm ?? "", phone: profile?.phone ?? "" }}
    />
  );
}
