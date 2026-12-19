"use client";

import BackButton from "@/(components)/generalComp/BackButton";
import { licenceSections } from "@/data/license-data";

export default function LicensesPage() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-start overflow-y-auto">
      <div className="flex w-full items-start p-2">
        <BackButton />
      </div>

      <main className="w-full max-w-3xl px-4 pb-10 sm:px-6">
        <header className="mb-6 rounded-2xl border border-slate-600/70 bg-slate-900/90 p-5 shadow-lg backdrop-blur sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            Contribo · Legal
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">
            Open-source licences
          </h1>
          <p className="mt-3 leading-relaxed text-slate-300">
            Contribo is built with open-source software and assets. This page
            credits the projects whose licences require attribution and points
            to the full third-party notices.
          </p>
        </header>

        <div className="flex flex-col gap-4">
          {licenceSections.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl border border-slate-600/70 bg-slate-800/80 p-5 shadow-lg backdrop-blur sm:p-6"
            >
              <h2 className="mb-4 text-lg font-semibold text-white">
                {section.title}
              </h2>

              <div className="flex flex-col gap-4">
                {section.items.map((item) => (
                  <article key={item.name}>
                    <h3 className="font-semibold text-slate-100">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                    {item.href && item.linkLabel && (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${item.name} licence (opens in a new tab)`}
                        className="mt-1 inline-block rounded text-sm font-medium text-sky-300 underline-offset-4 transition hover:text-sky-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                      >
                        {item.linkLabel}
                      </a>
                    )}
                  </article>
                ))}
              </div>

              {section.note && (
                <p className="mt-4 text-xs leading-relaxed text-slate-400">
                  {section.note}
                </p>
              )}
            </section>
          ))}
        </div>

        <footer className="mt-6 border-t rounded-2xl border border-slate-600/70 bg-slate-900/90 p-5 shadow-lg backdrop-blur sm:p-6 pt-4 text-xs leading-relaxed text-slate-400">
          <p>
            Contribo © 2025–2026 Giorgi Garsevanishvili ·{" "}
            <a
              href="https://polyformproject.org/licenses/noncommercial/1.0.0"
              target="_blank"
              rel="noreferrer"
              className="rounded underline-offset-4 transition hover:text-slate-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              PolyForm Noncommercial License 1.0.0
            </a>
          </p>
          <p>Event photos in the app are AI-generated.</p>
        </footer>
      </main>
    </div>
  );
}
