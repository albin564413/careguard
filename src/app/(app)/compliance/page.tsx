"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  FileText,
} from "lucide-react";

interface ComplianceData {
  overallScore: number;
  categories: Record<string, { score: number; max: number }>;
  gaps: {
    category: string;
    issue: string;
    severity: string;
    remediation: string;
    affectedResidents?: string[];
  }[];
  totalResidents: number;
}

const categoryLabels: Record<string, string> = {
  careNotesUpToDate: "Care Notes Up to Date",
  medicationCompleteness: "Medication Completeness",
  incidentReporting: "Incident Reporting",
  fluidMonitoring: "Fluid Monitoring",
  mobilityMonitoring: "Mobility Monitoring",
};

const severityBadge: Record<string, { bg: string; text: string }> = {
  high: { bg: "#FEE2E2", text: "#DC2626" },
  medium: { bg: "#FEF3C7", text: "#D97706" },
  low: { bg: "#DCFCE7", text: "#16A34A" },
};

export default function CompliancePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<ComplianceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/compliance/score")
        .then((r) => r.json())
        .then(setData)
        .finally(() => setLoading(false));
    }
  }, [status, router]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-lg" style={{ backgroundColor: "#F3F4F6" }} />
        <div className="grid grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg" style={{ backgroundColor: "#F3F4F6" }} />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const scoreColor =
    data.overallScore >= 80 ? "#16A34A" : data.overallScore >= 60 ? "#D97706" : "#DC2626";
  const scoreText =
    data.overallScore >= 80
      ? "Good — minor improvements needed"
      : data.overallScore >= 60
        ? "Fair — several areas need attention"
        : "Below standard — urgent action required";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-[14px]" style={{ color: "#6B7280" }}>
          {session?.user.careHomeName || "All Homes"} — CQC Readiness
        </p>
        <button
          className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium text-white"
          style={{ backgroundColor: "#1B2A4A" }}
        >
          <FileText className="h-3.5 w-3.5" />
          Generate CQC Report
        </button>
      </div>

      {/* Score header */}
      <div
        className="flex items-center gap-6 rounded-lg border bg-white px-6 py-5"
        style={{ borderColor: "#E5E7EB" }}
      >
        <div>
          <p className="text-[48px] font-bold leading-none" style={{ color: scoreColor }}>
            {data.overallScore}
          </p>
          <p className="text-[13px]" style={{ color: "#6B7280" }}>out of 100</p>
        </div>
        <div className="border-l pl-6" style={{ borderColor: "#E5E7EB" }}>
          <p className="text-[15px] font-semibold" style={{ color: "#111827" }}>
            {scoreText}
          </p>
          <p className="text-[13px]" style={{ color: "#9CA3AF" }}>
            Based on {data.totalResidents} active residents
          </p>
        </div>
      </div>

      {/* Category cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Object.entries(data.categories).map(([key, cat]) => {
          const pct = Math.round((cat.score / cat.max) * 100);
          const color = pct >= 80 ? "#16A34A" : pct >= 60 ? "#D97706" : "#DC2626";
          return (
            <div
              key={key}
              className="rounded-lg border bg-white px-4 py-4"
              style={{ borderColor: "#E5E7EB" }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium" style={{ color: "#374151" }}>
                  {categoryLabels[key] || key}
                </span>
                {pct >= 80 ? (
                  <CheckCircle className="h-4 w-4" style={{ color: "#16A34A" }} />
                ) : pct >= 60 ? (
                  <AlertTriangle className="h-4 w-4" style={{ color: "#D97706" }} />
                ) : (
                  <XCircle className="h-4 w-4" style={{ color: "#DC2626" }} />
                )}
              </div>
              <p className="mt-2 text-[24px] font-semibold leading-none" style={{ color }}>
                {pct}%
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: "#F3F4F6" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Compliance issues table */}
      <div>
        <h2 className="mb-3 text-[15px] font-semibold" style={{ color: "#111827" }}>
          Compliance Issues ({data.gaps.length})
        </h2>

        {data.gaps.length === 0 ? (
          <div
            className="flex items-center gap-2 rounded-lg border bg-white px-4 py-4"
            style={{ borderColor: "#E5E7EB" }}
          >
            <CheckCircle className="h-4 w-4" style={{ color: "#16A34A" }} />
            <p className="text-[14px] font-medium" style={{ color: "#111827" }}>
              No compliance gaps identified
            </p>
          </div>
        ) : (
          <div className="rounded-lg border bg-white" style={{ borderColor: "#E5E7EB" }}>
            <table className="w-full text-[14px]">
              <thead>
                <tr style={{ borderBottom: "1px solid #E5E7EB" }}>
                  <th className="px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>
                    Severity
                  </th>
                  <th className="px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>
                    Category
                  </th>
                  <th className="px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>
                    Issue
                  </th>
                  <th className="hidden px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider md:table-cell" style={{ color: "#6B7280" }}>
                    Affected
                  </th>
                  <th className="hidden px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider lg:table-cell" style={{ color: "#6B7280" }}>
                    Action Needed
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.gaps.map((gap, i) => {
                  const sev = severityBadge[gap.severity] || severityBadge.low;
                  return (
                    <tr key={i} style={{ borderBottom: "1px solid #F3F4F6" }}>
                      <td className="px-4 py-2.5">
                        <span
                          className="rounded-full px-2 py-0.5 text-[11px] font-medium capitalize"
                          style={{ backgroundColor: sev.bg, color: sev.text }}
                        >
                          {gap.severity}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-medium" style={{ color: "#374151" }}>
                        {gap.category}
                      </td>
                      <td className="px-4 py-2.5" style={{ color: "#374151" }}>
                        {gap.issue}
                      </td>
                      <td className="hidden px-4 py-2.5 md:table-cell">
                        {gap.affectedResidents && gap.affectedResidents.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {gap.affectedResidents.slice(0, 3).map((r) => (
                              <span key={r} className="rounded border px-1.5 py-0.5 text-[11px]" style={{ borderColor: "#E5E7EB", color: "#6B7280" }}>
                                {r}
                              </span>
                            ))}
                            {gap.affectedResidents.length > 3 && (
                              <span className="text-[11px]" style={{ color: "#9CA3AF" }}>
                                +{gap.affectedResidents.length - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: "#D1D5DB" }}>—</span>
                        )}
                      </td>
                      <td className="hidden px-4 py-2.5 text-[13px] lg:table-cell" style={{ color: "#6B7280" }}>
                        {gap.remediation}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
