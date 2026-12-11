import Link from "next/link";
import { LoginForm } from "./LoginForm";
import { DemoAccounts } from "./DemoAccounts";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto max-w-sm space-y-4 pt-6">
      <h1 className="text-2xl font-extrabold">Sign in</h1>
      <LoginForm next={next ?? ""} />
      <DemoAccounts />
      <p className="text-sm text-stone-600">
        New here? <Link href="/signup" className="font-semibold text-brand-600 underline">Create an account</Link>
      </p>
    </div>
  );
}
