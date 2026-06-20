"use client";

import { useState } from "react";
import { Loader2, CheckCircle, Calendar } from "lucide-react";

export default function BookDemoPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = e.currentTarget;
    const data = {
      fullName: (form.elements.namedItem("fullName") as HTMLInputElement).value,
      jobTitle: (form.elements.namedItem("jobTitle") as HTMLSelectElement).value,
      careHomeName: (form.elements.namedItem("careHomeName") as HTMLInputElement).value,
      numberOfBeds: parseInt(
        (form.elements.namedItem("numberOfBeds") as HTMLInputElement).value,
        10
      ),
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      bestTime: (form.elements.namedItem("bestTime") as HTMLSelectElement).value,
      notes: (form.elements.namedItem("notes") as HTMLTextAreaElement).value || undefined,
    };

    try {
      const res = await fetch("/api/demo-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Something went wrong. Please try again.");
      }

      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <section className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
        <CheckCircle className="mx-auto h-12 w-12" style={{ color: "var(--navy)" }} />
        <h1 className="mt-6 text-3xl font-bold tracking-tight" style={{ color: "var(--navy)" }}>
          Demo requested
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Thanks for your interest in CareGuard AI. We&apos;ll be in touch
          within one working day to arrange your demo.
        </p>
        <div className="mt-8 rounded-lg border border-border bg-slate-50 p-5">
          <Calendar className="mx-auto h-6 w-6 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            Want to schedule directly? Calendar booking link coming soon.
          </p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="mx-auto max-w-lg px-4 py-16 sm:px-6 sm:py-20">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: "var(--navy)" }}>
          Book a CareGuard Demo
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Tell us a bit about your care home and we&apos;ll be in touch within
          one working day.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="fullName" className="text-sm font-medium">
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="jobTitle" className="text-sm font-medium">
              Job title
            </label>
            <select
              id="jobTitle"
              name="jobTitle"
              required
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
            >
              <option value="">Select...</option>
              <option value="Manager">Manager</option>
              <option value="Director">Director</option>
              <option value="Owner">Owner</option>
              <option value="Clinical Lead">Clinical Lead</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="careHomeName" className="text-sm font-medium">
              Care home name
            </label>
            <input
              id="careHomeName"
              name="careHomeName"
              type="text"
              required
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="numberOfBeds" className="text-sm font-medium">
              Number of beds
            </label>
            <input
              id="numberOfBeds"
              name="numberOfBeds"
              type="number"
              min="1"
              required
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="phone" className="text-sm font-medium">
              Phone number
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="bestTime" className="text-sm font-medium">
              Best time to talk
            </label>
            <select
              id="bestTime"
              name="bestTime"
              required
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
            >
              <option value="">Select...</option>
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="notes" className="text-sm font-medium">
              Anything else you&apos;d like us to know{" "}
              <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: "var(--navy)" }}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Submitting..." : "Request Demo"}
          </button>
        </form>
      </section>
    </>
  );
}
