import Link from "next/link";
import {
  FileText,
  GitMerge,
  Bell,
  Smartphone,
  Activity,
  ClipboardCheck,
  Users,
  ShieldCheck,
  BellRing,
  CheckCircle,
  Lock,
  Server,
  FileCheck,
  ShieldAlert,
} from "lucide-react";

export const metadata = {
  title: "CareGuard AI — Early Health Risk Detection for UK Care Homes",
  description:
    "CareGuard AI reads daily care notes and flags early signs of UTIs, dehydration, falls, and infections so care teams can act in hours, not days.",
};

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p
              className="text-sm font-medium tracking-wide uppercase"
              style={{ color: "var(--navy)" }}
            >
              AI for UK Care Homes
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl" style={{ color: "var(--navy)" }}>
              Catch deterioration before it becomes a hospital&nbsp;admission
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground sm:text-xl">
              CareGuard AI reads your daily care notes and flags early signs of
              UTIs, dehydration, falls, and infections — so your team can act in
              hours, not days.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/book-demo"
                className="inline-flex items-center rounded-lg px-6 py-3 text-sm font-medium text-white transition-colors hover:opacity-90"
                style={{ backgroundColor: "var(--navy)" }}
              >
                Book a Demo
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                See How It Works
              </a>
            </div>
          </div>

          {/* Hero visual — CSS mockup of the mobile app */}
          <div className="flex justify-center lg:justify-end">
            <div className="w-full max-w-sm">
              <div className="rounded-2xl border border-border bg-white p-1 shadow-sm">
                {/* Phone frame */}
                <div className="rounded-xl bg-slate-50 p-4">
                  {/* Status bar */}
                  <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-medium">CareGuard AI</span>
                    <span>14:32</span>
                  </div>
                  {/* Care note being typed */}
                  <div className="rounded-lg border border-border bg-white p-3">
                    <p className="text-xs font-medium text-muted-foreground">
                      Care Note — Margaret T., Room 14
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-foreground">
                      Margaret seems a bit confused this morning, didn&apos;t
                      finish her tea, says she feels cold. Less mobile than
                      yesterday.
                    </p>
                  </div>
                  {/* AI feedback card */}
                  <div className="mt-3 rounded-lg border-l-4 border-l-amber-500 bg-amber-50 p-3">
                    <div className="flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                      <p className="text-xs font-semibold text-amber-800">
                        Possible UTI risk detected
                      </p>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-amber-700">
                      Third mention of confusion this week. Combined with reduced
                      fluid intake and feeling cold. Recommend nurse review within
                      2 hours.
                    </p>
                  </div>
                  {/* Risk timeline */}
                  <div className="mt-3 rounded-lg border border-border bg-white p-3">
                    <p className="text-xs font-medium text-muted-foreground">
                      Risk trend — 7 days
                    </p>
                    <div className="mt-2 flex items-end gap-1.5">
                      {[20, 20, 25, 30, 40, 55, 70].map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-sm transition-all"
                          style={{
                            height: `${h}px`,
                            backgroundColor:
                              h > 50
                                ? "#f59e0b"
                                : h > 30
                                  ? "#fbbf24"
                                  : "#e2e8f0",
                          }}
                        />
                      ))}
                    </div>
                    <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
                      <span>Mon</span>
                      <span>Today</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust strip */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-border pt-6">
          {[
            { icon: ClipboardCheck, text: "Built for the CQC Single Assessment Framework" },
            { icon: Lock, text: "GDPR compliant" },
            { icon: Activity, text: "NHS-aware clinical patterns" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon className="h-4 w-4" />
              <span>{text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* The Problem */}
      <section className="border-t border-border bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--navy)" }}>
            41% of emergency admissions from care homes are avoidable
          </h2>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { stat: "192,000", desc: "emergency hospital admissions from UK care homes per year" },
              { stat: "41%", desc: "of those potentially avoidable with earlier detection" },
              { stat: "32%", desc: "more A&E visits from residential homes vs nursing homes" },
            ].map(({ stat, desc }) => (
              <div
                key={stat}
                className="rounded-lg border border-border bg-white px-6 py-8 text-center"
              >
                <p className="text-3xl font-bold" style={{ color: "var(--navy)" }}>{stat}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-6 max-w-xl text-center text-xs text-muted-foreground">
            Source: The Health Foundation / NHS Improvement Analytics Unit
          </p>

          <p className="mx-auto mt-8 max-w-2xl text-center text-base leading-relaxed text-muted-foreground">
            Care homes generate vast amounts of data — daily notes, fluid logs,
            medication records, vitals — but most of it goes unanalysed. Subtle
            warning signs hide in care notes, only spotted when it&apos;s too
            late.
          </p>
        </div>
      </section>

      {/* How CareGuard Works */}
      <section id="how-it-works" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--navy)" }}>
            Three layers of clinical intelligence
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: FileText,
                title: "Read every care note",
                desc: "Our AI scans daily care notes the moment they're written, identifying language patterns that signal deterioration: confusion, reduced fluid intake, behavioural changes, appetite loss.",
              },
              {
                icon: GitMerge,
                title: "Connect the dots",
                desc: "CareGuard correlates notes with vitals, medication records, and mobility logs to detect risk patterns no single observation would reveal.",
              },
              {
                icon: Bell,
                title: "Alert the right person",
                desc: "When a pattern reaches a clinical threshold, CareGuard notifies the on-shift nurse instantly with evidence and a recommended action.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-lg border border-border p-6">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: "var(--navy)" }}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="mt-4 text-lg font-semibold" style={{ color: "var(--navy)" }}>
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

      {/* Killer Demo */}
      <section className="border-t border-border bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--navy)" }}>
            Real-time AI feedback at the bedside
          </h2>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
            {/* Left — demo mockup */}
            <div className="rounded-xl border border-border bg-white p-6">
              <div className="rounded-lg border border-border p-4">
                <p className="text-xs font-medium text-muted-foreground">
                  Carer typing note...
                </p>
                <p className="mt-2 text-sm leading-relaxed">
                  &ldquo;Margaret seems a bit confused this morning, didn&apos;t
                  finish her tea, says she feels cold&rdquo;
                </p>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground">AI analysis</span>
                <div className="h-px flex-1 bg-border" />
              </div>
              <div className="mt-4 rounded-lg border-l-4 border-l-amber-500 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-800">
                  Monitoring: Possible early UTI pattern
                </p>
                <p className="mt-1 text-sm leading-relaxed text-amber-700">
                  This is the third confusion mention this week. Combined with
                  reduced fluid intake. Recommend nurse review.
                </p>
              </div>
            </div>

            {/* Right — explanation */}
            <div>
              <p className="text-base leading-relaxed text-muted-foreground">
                As carers write their daily notes, CareGuard analyses them
                in real time against the resident&apos;s history. No extra
                steps, no separate system — just smarter care notes.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Catches patterns humans miss across shifts and days",
                  "Supports staff, doesn't surveil them",
                  "Works on any phone or tablet",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--navy)" }} />
                    <span className="text-sm text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* What's Included */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--navy)" }}>
            Everything you need in one platform
          </h2>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Smartphone, title: "Mobile app for carers and nurses" },
              { icon: ShieldCheck, title: "Real-time AI risk detection" },
              { icon: Activity, title: "NEWS2 vitals scoring" },
              { icon: ClipboardCheck, title: "CQC compliance dashboard" },
              { icon: Users, title: "Resident risk profiles" },
              { icon: BellRing, title: "Push notifications for critical alerts" },
            ].map(({ icon: Icon, title }) => (
              <div
                key={title}
                className="flex items-start gap-4 rounded-lg border border-border p-5"
              >
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">{title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-border bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--navy)" }}>
            Simple, per-bed pricing
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {[
              {
                name: "Core",
                price: "8",
                desc: "Risk engine, dashboard, care note analysis",
                features: ["AI risk detection engine", "Staff dashboard", "Care note analysis", "Email alerts"],
                popular: false,
              },
              {
                name: "Professional",
                price: "12",
                desc: "Everything in Core + compliance monitoring + PDF reports + unlimited users",
                features: [
                  "Everything in Core",
                  "CQC compliance monitoring",
                  "PDF reports",
                  "Unlimited users",
                  "Priority support",
                ],
                popular: true,
              },
              {
                name: "Enterprise",
                price: "20",
                desc: "Everything in Professional + staffing intelligence + multi-home analytics + API access + dedicated support",
                features: [
                  "Everything in Professional",
                  "Staffing intelligence",
                  "Multi-home analytics",
                  "API access",
                  "Dedicated account manager",
                ],
                popular: false,
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`rounded-lg border bg-white p-6 ${
                  tier.popular ? "border-2 ring-1 ring-offset-0" : "border-border"
                }`}
                style={tier.popular ? { borderColor: "var(--navy)" } : undefined}
              >
                {tier.popular && (
                  <span
                    className="mb-3 inline-block rounded-full px-3 py-0.5 text-xs font-medium text-white"
                    style={{ backgroundColor: "var(--navy)" }}
                  >
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-semibold">{tier.name}</h3>
                <p className="mt-3">
                  <span className="text-3xl font-bold" style={{ color: "var(--navy)" }}>
                    &pound;{tier.price}
                  </span>
                  <span className="text-sm text-muted-foreground">/bed/month</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{tier.desc}</p>
                <ul className="mt-5 space-y-2">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--navy)" }} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/book-demo"
                  className={`mt-6 block rounded-lg py-2.5 text-center text-sm font-medium transition-colors ${
                    tier.popular
                      ? "text-white hover:opacity-90"
                      : "border border-border text-foreground hover:bg-secondary"
                  }`}
                  style={tier.popular ? { backgroundColor: "var(--navy)" } : undefined}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-md text-center text-sm text-muted-foreground">
            Volume discounts available for groups of 5+ homes.{" "}
            <Link href="/contact" className="underline underline-offset-2 hover:text-foreground">
              Get in touch for a quote.
            </Link>
          </p>

          <div className="mt-6 text-center">
            <Link
              href="/book-demo"
              className="inline-flex rounded-lg px-6 py-3 text-sm font-medium text-white transition-colors hover:opacity-90"
              style={{ backgroundColor: "var(--navy)" }}
            >
              Book a Demo to Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Trust & Compliance */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--navy)" }}>
            Built for UK healthcare
          </h2>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { icon: ClipboardCheck, label: "CQC Single Assessment Framework aware" },
              { icon: Lock, label: "GDPR / UK Data Protection Act 2018" },
              { icon: FileCheck, label: "ICO registered" },
              { icon: Server, label: "NHS DSPT aligned" },
              { icon: ShieldCheck, label: "Cyber Essentials" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center rounded-lg border border-border p-5 text-center"
              >
                <Icon className="h-6 w-6 text-muted-foreground" />
                <p className="mt-2 text-xs font-medium leading-snug text-foreground">{label}</p>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-muted-foreground">
            All data is hosted on UK-based servers. CareGuard maintains full
            audit trails and operates as a clinical decision-support tool — it
            advises, never acts autonomously. Your clinical judgement always
            comes first.
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-20" style={{ backgroundColor: "var(--navy)" }}>
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Reduce avoidable hospital admissions in your home
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-300">
            See CareGuard in action with a free 30-minute demo. We&apos;ll walk
            you through how it would work in your home with your data.
          </p>
          <Link
            href="/book-demo"
            className="mt-8 inline-flex rounded-lg bg-white px-8 py-3.5 text-sm font-medium transition-colors hover:bg-slate-100"
            style={{ color: "var(--navy)" }}
          >
            Book Your Demo
          </Link>
          <p className="mt-4 text-sm text-slate-400">
            No credit card. No pressure. Real conversation.
          </p>
        </div>
      </section>
    </>
  );
}
