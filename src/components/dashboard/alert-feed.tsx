"use client";

import Link from "next/link";
import { CheckCircle } from "lucide-react";

interface Alert {
  id: string;
  riskType: string;
  severity: string;
  evidence: any;
  recommendation: string;
  status: string;
  detectedAt: string;
  resident: {
    id: string;
    firstName: string;
    lastName: string;
    roomNumber: string;
  };
}

interface AlertFeedProps {
  alerts: Alert[];
  onAction: (id: string, action: string, notes?: string) => void;
}

const severityBadge: Record<string, { bg: string; text: string }> = {
  critical: { bg: "#FEE2E2", text: "#DC2626" },
  high: { bg: "#FFEDD5", text: "#EA580C" },
  medium: { bg: "#FEF3C7", text: "#D97706" },
  low: { bg: "#DCFCE7", text: "#16A34A" },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function AlertFeed({ alerts }: AlertFeedProps) {
  if (alerts.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center rounded-lg border bg-white py-10 text-center"
        style={{ borderColor: "#E5E7EB" }}
      >
        <CheckCircle className="h-8 w-8" style={{ color: "#16A34A" }} />
        <p className="mt-2 text-[15px] font-medium" style={{ color: "#111827" }}>
          No active alerts
        </p>
        <p className="text-[13px]" style={{ color: "#6B7280" }}>
          All residents are within normal parameters
        </p>
      </div>
    );
  }

  const display = alerts.slice(0, 8);

  return (
    <div className="rounded-lg border bg-white" style={{ borderColor: "#E5E7EB" }}>
      <table className="w-full text-[14px]">
        <thead>
          <tr style={{ backgroundColor: "#F9FAFB", borderBottom: "1px solid #E5E7EB" }}>
            <th className="px-4 py-2.5 text-left text-[12px] font-semibold uppercase tracking-wider" style={{ color: "#6B7280" }}>
              Resident
            </th>
            <th className="hidden px-4 py-2.5 text-left text-[12px] font-semibold uppercase tracking-wider sm:table-cell" style={{ color: "#6B7280" }}>
              Room
            </th>
            <th className="px-4 py-2.5 text-left text-[12px] font-semibold uppercase tracking-wider" style={{ color: "#6B7280" }}>
              Risk Type
            </th>
            <th className="px-4 py-2.5 text-left text-[12px] font-semibold uppercase tracking-wider" style={{ color: "#6B7280" }}>
              Severity
            </th>
            <th className="hidden px-4 py-2.5 text-left text-[12px] font-semibold uppercase tracking-wider md:table-cell" style={{ color: "#6B7280" }}>
              Detected
            </th>
            <th className="px-4 py-2.5 text-left text-[12px] font-semibold uppercase tracking-wider" style={{ color: "#6B7280" }}>
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {display.map((alert) => {
            const sev = severityBadge[alert.severity] || severityBadge.low;
            return (
              <tr
                key={alert.id}
                className="h-12 cursor-pointer transition-colors hover:bg-[#F9FAFB]"
                style={{ borderBottom: "1px solid #E5E7EB" }}
                onClick={() => window.location.href = `/residents/${alert.resident.id}`}
              >
                <td className="px-4 py-2.5">
                  <span className="font-medium" style={{ color: "#111827" }}>
                    {alert.resident.firstName} {alert.resident.lastName}
                  </span>
                </td>
                <td className="hidden px-4 py-2.5 sm:table-cell" style={{ color: "#6B7280" }}>
                  {alert.resident.roomNumber}
                </td>
                <td className="px-4 py-2.5 capitalize" style={{ color: "#374151" }}>
                  {alert.riskType.replace("_", " ")}
                </td>
                <td className="px-4 py-2.5">
                  <span
                    className="inline-block rounded-full px-2 py-0.5 text-[12px] font-medium capitalize"
                    style={{ backgroundColor: sev.bg, color: sev.text }}
                  >
                    {alert.severity}
                  </span>
                </td>
                <td className="hidden px-4 py-2.5 text-[13px] md:table-cell" style={{ color: "#9CA3AF" }}>
                  {timeAgo(alert.detectedAt)}
                </td>
                <td className="px-4 py-2.5">
                  <Link
                    href={`/residents/${alert.resident.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors hover:bg-[#F3F4F6]"
                    style={{ borderColor: "#E5E7EB", color: "#374151" }}
                  >
                    Open
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
