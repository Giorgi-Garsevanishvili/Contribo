import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Privacy Policy - Contribo",
  description: "Privacy policy for this Contribo instance",
};

export const dynamic = "force-dynamic";

function getPrivacyPolicyUrl(): string | null {
  const value = process.env.PRIVACY_POLICY_URL?.trim();

  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);

    if (url.protocol !== "https:") {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

export default function PrivacyPage() {
  const privacyPolicyUrl = getPrivacyPolicyUrl();

  if (privacyPolicyUrl) {
    redirect(privacyPolicyUrl);
  }

  return (
    <div className="flex h-full w-full items-start justify-center overflow-y-auto px-4 py-10 sm:px-6">
      <main className="w-full max-w-3xl rounded-2xl border border-slate-600/70 bg-slate-800/80 p-6 shadow-lg backdrop-blur sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
          Contribo · Privacy
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white">
          Privacy policy not published here yet
        </h1>

        <div className="mt-4 space-y-4 leading-relaxed text-slate-300">
          <p>
            The organisation operating this Contribo instance has not yet
            configured a privacy-policy link for this deployment.
          </p>

          <p>
            Please ask the organisation’s deployer, IT administrator, or section
            administrator to provide the current privacy policy through another
            channel, or to configure the{" "}
            <code className="rounded bg-slate-900 px-1.5 py-0.5 text-sm text-sky-300">
              PRIVACY_POLICY_URL
            </code>{" "}
            environment variable for this instance.
          </p>

          <p className="text-sm text-slate-400">
            This notice is not a privacy policy. The organisation operating this
            instance remains responsible for publishing its privacy information
            and explaining how personal data is processed.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Back to Contribo
          </Link>

          <Link
            href="/licenses"
            className="rounded-lg border border-slate-500 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Open-source licences
          </Link>
        </div>
      </main>
    </div>
  );
}
