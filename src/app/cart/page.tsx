import { getProfile } from "@/lib/auth";
import { CartView } from "./CartView";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const profile = await getProfile();
  return (
    <CartView
      signedIn={!!profile}
      defaults={{ dorm: profile?.dorm ?? "", phone: profile?.phone ?? "" }}
    />
  );
}
