import Link from "next/link";
import type { Route } from "next";
import { DashboardNav } from "./DashboardNav";

type Section = {
  title: string;
  description: string;
  bullets?: string[];
};

type Props = {
  kicker: string;
  title: string;
  subtitle: string;
  sections: Section[];
  ctas?: Array<{ href: Route; label: string }>;
};

export function InfoPage({ kicker, title, subtitle, sections, ctas }: Props) {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <p className="pill">{kicker}</p>
        <h1 className="display-font mt-4 text-4xl font-bold leading-tight text-ink">{title}</h1>
        <p className="mt-3 max-w-3xl text-slate-700">{subtitle}</p>

        {ctas && ctas.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {ctas.map((cta) => (
              <Link
                key={cta.href}
                href={cta.href}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-coral"
              >
                {cta.label}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {sections.map((section) => (
            <article key={section.title} className="rounded-2xl border border-slate-200 bg-white/80 p-5">
              <h2 className="display-font text-xl font-bold">{section.title}</h2>
              <p className="mt-2 text-sm text-slate-700">{section.description}</p>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm text-slate-700">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>• {bullet}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}