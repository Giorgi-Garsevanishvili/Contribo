import Link from "next/link";

type LegalLinksProps = {
  className?: string;
};

function LegalLinks({ className = "" }: LegalLinksProps) {
  return (
    <div
      className={`flex items-center justify-center gap-2 text-[11px] tracking-wide text-slate-400 ${className}`}
    >
      <Link
        href="/privacy"
        className="transition-colors hover:text-slate-200 hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
      >
        Privacy Policy
      </Link>

      <span aria-hidden="true">·</span>

      <Link
        href="/licenses"
        className="transition-colors hover:text-slate-200 hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
      >
        Open-source licences
      </Link>
    </div>
  );
}

export default LegalLinks;
