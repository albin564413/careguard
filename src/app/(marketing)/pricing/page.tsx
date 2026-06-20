import Link from "next/link";
import { CheckCircle } from "lucide-react";

export const metadata = {
  title: "Pricing — CareGuard AI",
  description:
    "Simple per-bed pricing for AI-powered health risk detection in UK care homes. Plans from £8/bed/month.",
};

const tiers = [
  {
    name: "Core",
    price: "8",
    desc: "Essential risk detection for smaller homes getting started with AI-assisted care.",
    features: [
      "AI risk detection engine",
      "Care note analysis (NLP)",
      "Staff dashboard",
      "Resident risk profiles",
      "Email alerts for high-risk events",
      "Basic reporting",
      "Up to 20 user accounts",
      "Email support",
    ],
    popular: false,
  },
  {
    name: "Professional",
    price: "12",
    desc: "Complete risk intelligence with compliance tools for homes that need full oversight.",
    features: [
      "Everything in Core",
      "CQC compliance monitoring dashboard",
      "PDF reports for inspections",
      "Unlimited user accounts",
      "NEWS2 vitals scoring",
      "Medication interaction alerts",
      "Push notifications (mobile)",
      "Priority email & phone support",
      "Quarterly review calls",
    ],
    popular: true,
  },
  {
    name: "Enterprise",
    price: "20",
    desc: "Multi-home intelligence with API access and dedicated support for care groups.",
    features: [
      "Everything in Professional",
      "Staffing intelligence module",
      "Multi-home analytics & benchmarking",
      "API access for custom integrations",
      "Dedicated account manager",
      "Custom alert thresholds",
      "Data migration support",
      "On-site training sessions",
      "SLA guarantee",
    ],
    popular: false,
  },
];

const faqs = [
  {
    q: "How is pricing calculated?",
    a: "Pricing is per registered bed, not per occupied bed. If your home has 40 registered beds, you pay for 40 beds regardless of occupancy. This keeps billing predictable and means you're never penalised for vacancies.",
  },
  {
    q: "Is there a contract?",
    a: "We offer monthly and annual billing. Annual plans come with a 15% discount. There's no lock-in — you can cancel at the end of any billing period. We're confident you'll stay because of the results, not the contract.",
  },
  {
    q: "What's the implementation process?",
    a: "Implementation takes approximately 4 weeks: onboarding and configuration (week 1), data integration (week 2), staff training (week 3), and go-live with monitoring (week 4). We handle the technical work — your team stays focused on care.",
  },
  {
    q: "Do you offer training?",
    a: "Yes. All plans include online training for your team. Enterprise plans include on-site training sessions. CareGuard is designed to be intuitive — most carers are comfortable using it within a single shift.",
  },
  {
    q: "What about data migration from our existing system?",
    a: "We support data import from most major UK care management systems via CSV or API. Enterprise plans include dedicated data migration support. Historical data helps CareGuard build better risk profiles from day one.",
  },
];

export default function PricingPage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <h1 className="text-center text-4xl font-bold tracking-tight sm:text-5xl" style={{ color: "var(--navy)" }}>
          Simple, per-bed pricing
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-center text-lg text-muted-foreground">
          No setup fees. No hidden costs. Choose the plan that fits your home
          and scale when you&apos;re ready.
        </p>
      </section>

      {/* Pricing cards */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-3">
          {tiers.map((tier) => (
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
              <h3 className="text-xl font-semibold">{tier.name}</h3>
              <p className="mt-3">
                <span className="text-4xl font-bold" style={{ color: "var(--navy)" }}>
                  &pound;{tier.price}
                </span>
                <span className="text-sm text-muted-foreground">/bed/month</span>
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {tier.desc}
              </p>
              <ul className="mt-6 space-y-2.5">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <CheckCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: "var(--navy)" }}
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/book-demo"
                className={`mt-8 block rounded-lg py-2.5 text-center text-sm font-medium transition-colors ${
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
      </section>

      {/* FAQ */}
      <section className="border-t border-border bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--navy)" }}>
            Frequently asked questions
          </h2>

          <div className="mt-8 space-y-6">
            {faqs.map(({ q, a }) => (
              <div key={q} className="rounded-lg border border-border bg-white p-5">
                <h3 className="text-base font-semibold" style={{ color: "var(--navy)" }}>
                  {q}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20" style={{ backgroundColor: "var(--navy)" }}>
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight text-white">
            See CareGuard in your home
          </h2>
          <p className="mt-4 text-lg text-slate-300">
            Book a free demo and we&apos;ll walk you through which plan is right
            for your home.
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
