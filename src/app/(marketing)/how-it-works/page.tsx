import Link from "next/link";
import {
  FileText,
  Brain,
  TrendingUp,
  Bell,
  ArrowRight,
  CheckCircle,
  Calendar,
  Users,
  Database,
  Zap,
} from "lucide-react";

export const metadata = {
  title: "How It Works — CareGuard AI",
  description:
    "Learn how CareGuard AI analyses care notes, detects deterioration patterns, and alerts care teams before emergencies happen.",
};

export default function HowItWorksPage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl" style={{ color: "var(--navy)" }}>
          How CareGuard AI works
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          From care note to clinical alert in seconds — here&apos;s what happens
          under the hood.
        </p>
      </section>

      {/* The Problem */}
      <section className="border-t border-border bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--navy)" }}>
            The problem with current care home software
          </h2>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>
              Most care management systems are built for record-keeping, not
              intelligence. Staff diligently write daily notes, log vitals, and
              record fluid intake — but this data sits in silos. No one reads
              every note across every shift across every resident.
            </p>
            <p>
              When a resident starts showing subtle signs of deterioration — a
              little more confused than usual, drinking slightly less, slightly
              warmer — these signals are spread across multiple notes written by
              different carers on different days. By the time the pattern becomes
              obvious, it&apos;s often an ambulance call.
            </p>
            <p>
              The NHS estimates that 41% of emergency admissions from care homes
              could be avoided with earlier detection. That&apos;s not a
              technology problem — it&apos;s an analysis problem. The data
              already exists. It just isn&apos;t being read.
            </p>
          </div>
        </div>
      </section>

      {/* How the engine works */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--navy)" }}>
            How CareGuard&apos;s AI engine works
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            CareGuard processes care data through four stages, each building on
            the last.
          </p>

          {/* Pipeline diagram */}
          <div className="mt-10 grid gap-4 sm:grid-cols-4">
            {[
              { icon: FileText, step: "1", title: "Care notes", desc: "Daily notes, observations, and handover records are ingested the moment they're saved." },
              { icon: Brain, step: "2", title: "AI analysis", desc: "Natural language processing identifies clinical keywords, sentiment shifts, and behavioural changes." },
              { icon: TrendingUp, step: "3", title: "Pattern detection", desc: "The risk engine correlates findings with vitals, medications, mobility, and fluid data over time." },
              { icon: Bell, step: "4", title: "Alert generation", desc: "When risk scores cross clinical thresholds, targeted alerts are sent to the right staff member." },
            ].map(({ icon: Icon, step, title, desc }, i) => (
              <div key={step} className="relative">
                <div className="rounded-lg border border-border bg-white p-5">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: "var(--navy)" }}
                    >
                      {step}
                    </div>
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold" style={{ color: "var(--navy)" }}>
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {desc}
                  </p>
                </div>
                {i < 3 && (
                  <div className="hidden sm:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What makes it different */}
      <section className="border-t border-border bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--navy)" }}>
            What makes it different
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Unlike general-purpose care management platforms, CareGuard was
            designed from the ground up for one purpose: catching deterioration
            early.
          </p>

          <div className="mt-8 space-y-6">
            {[
              {
                title: "Clinical NLP, not keyword matching",
                desc: "Most systems flag individual words. CareGuard understands context — 'didn't finish her tea' means something different on its own than when combined with 'confused' and 'less mobile' in the same week.",
              },
              {
                title: "Cross-data-source correlation",
                desc: "A single care note might not raise concern. But when you combine that note with falling fluid intake, a missed medication, and a slight temperature rise — a pattern emerges. CareGuard connects data that typically lives in separate tabs.",
              },
              {
                title: "Decision support, not decision making",
                desc: "CareGuard never overrides clinical judgement. It provides evidence-based alerts with full context, so nurses and carers can make informed decisions faster.",
              },
              {
                title: "Built for UK regulation",
                desc: "Aligned with the CQC Single Assessment Framework, GDPR, and NHS data standards from day one — not retrofitted to meet compliance as an afterthought.",
              },
            ].map(({ title, desc }) => (
              <div key={title} className="rounded-lg border border-border bg-white p-5">
                <h3 className="text-base font-semibold" style={{ color: "var(--navy)" }}>
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Implementation timeline */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--navy)" }}>
            Implementation in 4 weeks
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            We handle the heavy lifting. Your team stays focused on care.
          </p>

          <div className="mt-10 space-y-0">
            {[
              {
                icon: Calendar,
                week: "Week 1",
                title: "Onboarding & configuration",
                desc: "We set up your CareGuard instance, configure care home details, resident profiles, and user accounts. Your data stays in the UK throughout.",
              },
              {
                icon: Database,
                week: "Week 2",
                title: "Data integration",
                desc: "We connect CareGuard to your existing care management system or import historical data. We support CSV imports and direct API connections.",
              },
              {
                icon: Users,
                week: "Week 3",
                title: "Staff training",
                desc: "Short, practical training sessions for carers, nurses, and managers. CareGuard is designed to require minimal training — if they can write a care note, they can use CareGuard.",
              },
              {
                icon: Zap,
                week: "Week 4",
                title: "Go live & monitor",
                desc: "We go live with full support. Our team monitors the system alongside yours for the first week to ensure everything is working as expected.",
              },
            ].map(({ icon: Icon, week, title, desc }, i) => (
              <div key={week} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: "var(--navy)" }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  {i < 3 && (
                    <div className="h-full w-px bg-border" />
                  )}
                </div>
                <div className="pb-8">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {week}
                  </p>
                  <h3 className="mt-1 text-base font-semibold" style={{ color: "var(--navy)" }}>
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20" style={{ backgroundColor: "var(--navy)" }}>
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Ready to see it in action?
          </h2>
          <p className="mt-4 text-lg text-slate-300">
            Book a 30-minute demo and we&apos;ll show you exactly how CareGuard
            would work in your home.
          </p>
          <Link
            href="/book-demo"
            className="mt-8 inline-flex rounded-lg bg-white px-8 py-3.5 text-sm font-medium transition-colors hover:bg-slate-100"
            style={{ color: "var(--navy)" }}
          >
            Book Your Demo
          </Link>
        </div>
      </section>
    </>
  );
}
