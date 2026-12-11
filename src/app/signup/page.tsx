import Link from "next/link";
import { SignupForm } from "./SignupForm";

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-sm space-y-4 pt-6">
      <h1 className="text-2xl font-extrabold">Create an account</h1>
      <p className="text-sm text-stone-600">For KBU students, teachers and staff. Shop owners sign up here too; an admin then links your shop.</p>
      <SignupForm />
      <p className="text-sm text-stone-600">
        Already have an account? <Link href="/login" className="font-semibold text-brand-600 underline">Sign in</Link>
      </p>
    </div>
  );
}
