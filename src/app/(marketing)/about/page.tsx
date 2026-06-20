import Link from "next/link";

export const metadata = {
  title: "About — CareGuard AI",
  description:
    "CareGuard AI is on a mission to reduce avoidable hospital admissions from UK care homes through AI-powered early detection.",
};

export default function AboutPage() {
  return (
    <>
      {/* Mission */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl" style={{ color: "var(--navy)" }}>
          About CareGuard AI
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          Our mission is simple: give care home teams the tools to spot health
          deterioration early, so fewer residents end up in hospital
          unnecessarily.
        </p>
      </section>

      {/* The problem story */}
      <section className="border-t border-border bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--navy)" }}>
            The problem we&apos;re solving
          </h2>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>
              Every year, 192,000 emergency hospital admissions come from UK
              care homes. Research by The Health Foundation and the NHS
              Improvement Analytics Unit found that 41% of these admissions could
              potentially be avoided with earlier detection and intervention.
            </p>
            <p>
              That&apos;s nearly 79,000 people — someone&apos;s mum, someone&apos;s
              grandad — being blue-lighted to A&E when, with the right
              information at the right time, they could have been treated in
              their home. It means distress for residents, stress for families,
              pressure on NHS beds, and worse outcomes for everyone.
            </p>
            <p>
              The data to catch these events early already exists. Carers write
              detailed notes every shift. Vitals are recorded. Fluid intake is
              logged. But no human can read every note, across every resident,
              across every shift, and spot the pattern forming over days. That&apos;s
              what CareGuard does.
            </p>
          </div>
        </div>
      </section>

      {/* Built in the UK */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--navy)" }}>
            Built in the UK by people who care
          </h2>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>
              CareGuard AI is built in the United Kingdom, specifically for UK
              care homes and UK regulation. We understand CQC inspections, the
              Single Assessment Framework, NHS data standards, and the
              day-to-day reality of residential and nursing care.
            </p>
            <p>
              We&apos;re not a Silicon Valley product retrofitted for the UK
              market. Our clinical patterns are informed by NHS guidelines, our
              compliance features are designed around CQC requirements, and our
              data never leaves UK servers.
            </p>
          </div>
        </div>
      </section>

      {/* Founder */}
      <section className="border-t border-border bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--navy)" }}>
            Our team
          </h2>
          <div className="mt-8 rounded-lg border border-border bg-white p-6">
            <div className="flex items-center gap-4">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold text-white"
                style={{ backgroundColor: "var(--navy)" }}
              >
                AG
              </div>
              <div>
                <h3 className="text-base font-semibold" style={{ color: "var(--navy)" }}>
                  Founder & CEO
                </h3>
                <p className="text-sm text-muted-foreground">
                  Background in healthcare technology and AI. Driven by the
                  belief that better software can meaningfully reduce avoidable
                  harm in care settings.
                </p>
              </div>
            </div>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            We&apos;re a small, focused team building something that matters.
            If you&apos;re passionate about improving care home outcomes,{" "}
            <Link href="/contact" className="underline underline-offset-2 hover:text-foreground">
              we&apos;d love to hear from you
            </Link>.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20" style={{ backgroundColor: "var(--navy)" }}>
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Join us in reducing avoidable admissions
          </h2>
          <p className="mt-4 text-lg text-slate-300">
            See how CareGuard could work in your home.
          </p>
          <Link
            href="/book-demo"
            className="mt-8 inline-flex rounded-lg bg-white px-8 py-3.5 text-sm font-medium transition-colors hover:bg-slate-100"
            style={{ color: "var(--navy)" }}
          >
            Book a Demo
          </Link>
        </div>
      </section>
    </>
  );
}
