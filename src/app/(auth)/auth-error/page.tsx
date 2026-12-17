import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sign-in interrupted - Contribo",
};

type AuthErrorPageProps = {
  searchParams: Promise<{
    error?: string | string[];
  }>;
};

const errorMessages: Record<string, string> = {
  AccessDenied:
    "This account does not have access to Contribo. Please use an approved account or contact your section administrator.",
  Configuration:
    "Your sign-in link expired or the sign-in flow was interrupted. Please start again from Contribo.",
  Verification:
    "This sign-in link is no longer valid. Please start again from Contribo.",
};

export default async function AuthErrorPage({
  searchParams,
}: AuthErrorPageProps) {
  const { error } = await searchParams;
  const errorCode = Array.isArray(error) ? error[0] : error;

  const message =
    (errorCode && errorMessages[errorCode]) ||
    "Something interrupted your sign-in. Please start again from Contribo.";

  return (
    <section className="mx-4 flex w-full max-w-md flex-col items-center rounded-4xl bg-white/90 p-8 text-center shadow-2xl">
      <p className="orbitron text-sm font-bold tracking-wide text-[#18324d]">
        Contribo
      </p>

      <h1 className="mt-4 text-2xl font-bold text-[#18324d]">
        Sign-in interrupted
      </h1>

      <p className="mt-3 text-sm leading-6 text-slate-600">{message}</p>

      {/* Use full-page navigation so Chrome starts a fresh history entry
          at Contribo instead of replaying the old OAuth redirect chain. */}
      <Link className="btn-log mt-6 self-stretch" href="/">
        Back to Contribo
      </Link>

      <a
        className="mt-4 text-sm font-medium text-[#18324d] underline underline-offset-4"
        href="/signin"
      >
        Try signing in again
      </a>
    </section>
  );
}
