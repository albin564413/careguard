"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Loader2, CheckCircle } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    // Simulate submission delay
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setSubmitted(true);
  }

  return (
    <>
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl" style={{ color: "var(--navy)" }}>
          Get in touch
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Questions about CareGuard? We&apos;d love to hear from you.
        </p>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Contact info */}
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <Mail className="mt-1 h-5 w-5 text-muted-foreground" />
              <div>
                <h3 className="text-sm font-semibold">Email</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  hello@careguard.ai
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="mt-1 h-5 w-5 text-muted-foreground" />
              <div>
                <h3 className="text-sm font-semibold">Phone</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  +44 (0) 20 7946 0958
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <MapPin className="mt-1 h-5 w-5 text-muted-foreground" />
              <div>
                <h3 className="text-sm font-semibold">Address</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  CareGuard AI Ltd
                  <br />
                  71-75 Shelton Street
                  <br />
                  London WC2H 9JQ
                  <br />
                  United Kingdom
                </p>
              </div>
            </div>
          </div>

          {/* Contact form */}
          <div className="rounded-lg border border-border bg-white p-6">
            {submitted ? (
              <div className="flex flex-col items-center py-8 text-center">
                <CheckCircle className="h-10 w-10" style={{ color: "var(--navy)" }} />
                <h3 className="mt-4 text-lg font-semibold" style={{ color: "var(--navy)" }}>
                  Message sent
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Thanks for getting in touch. We&apos;ll reply within one
                  working day.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="name" className="text-sm font-medium">
                    Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-sm font-medium">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="message" className="text-sm font-medium">
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    required
                    className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: "var(--navy)" }}
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
