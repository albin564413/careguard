"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RiskOverview } from "@/components/dashboard/risk-overview";
import { AlertFeed } from "@/components/dashboard/alert-feed";
import { ResidentHeatmap } from "@/components/dashboard/resident-heatmap";
import { AlertTrendChart } from "@/components/dashboard/alert-trend-chart";
import { RefreshCw, Loader2, AlertTriangle, FileText, Bell, CheckCircle } from "lucide-react";
import { formatDateTimeUK } from "@/lib/utils";

interface DashboardData {
  totalResidents: number;
  riskCounts: { critical: number; high: number; medium: number; low: number };
  alertSeverityCounts: { critical: number; high: number; medium: number; low: number };
  totalActiveAlerts: number;
  alertTrend: { date: string; count: number }[];
  recentAlerts: any[];
  residents: any[];
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard/summary");
      if (res.ok) {
        setData(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetchData();
    }
  }, [status, router, fetchData]);

  const handleAlertAction = async (
    id: string,
    action: string,
    notes?: string
  ) => {
    await fetch("/api/risk-alerts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, notes }),
    });
    fetchData();
  };

  const handleRunScan = async () => {
    setScanning(true);
    try {
      await fetch("/api/risk-engine/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      await fetchData();
    } finally {
      setScanning(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-lg"
              style={{ backgroundColor: "#F3F4F6" }}
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-lg" style={{ backgroundColor: "#F3F4F6" }} />
      </div>
    );
  }

  if (!data) return null;

  const criticalAlerts = data.recentAlerts.filter(
    (a) => a.severity === "critical"
  );

  return (
    <div className="space-y-5">
      {/* Critical alerts banner */}
      {criticalAlerts.length > 0 && (
        <div
          className="flex items-center justify-between rounded-lg border-l-4 bg-white px-4 py-3"
          style={{ borderLeftColor: "#DC2626", borderTop: "1px solid #E5E7EB", borderRight: "1px solid #E5E7EB", borderBottom: "1px solid #E5E7EB" }}
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0" style={{ color: "#DC2626" }} />
            <div>
              <p className="text-[14px] font-semibold" style={{ color: "#111827" }}>
                {criticalAlerts.length} resident{criticalAlerts.length !== 1 ? "s" : ""} need{criticalAlerts.length === 1 ? "s" : ""} immediate attention
              </p>
              <p className="text-[13px]" style={{ color: "#6B7280" }}>
                {criticalAlerts
                  .map(
                    (a) =>
                      `${a.resident.firstName} ${a.resident.lastName} (${a.riskType.replace("_", " ")})`
                  )
                  .join(", ")}
              </p>
            </div>
          </div>
          <Link
            href="/alerts"
            className="shrink-0 rounded-md px-3 py-1.5 text-[13px] font-medium text-white"
            style={{ backgroundColor: "#DC2626" }}
          >
            Review Now
          </Link>
        </div>
      )}

      {/* Action row */}
      <div className="flex items-center justify-between">
        <p className="text-[14px]" style={{ color: "#6B7280" }}>
          {session?.user.careHomeName || "All Care Homes"}
        </p>
        {session?.user.role !== "carer" && (
          <button
            onClick={handleRunScan}
            disabled={scanning}
            className="flex items-center gap-2 rounded-md border px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-[#F3F4F6] disabled:opacity-50"
            style={{ borderColor: "#E5E7EB", color: "#374151" }}
          >
            {scanning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            {scanning ? "Scanning..." : "Run Risk Scan"}
          </button>
        )}
      </div>

      {/* Stat cards */}
      <RiskOverview
        riskCounts={data.riskCounts}
        totalActiveAlerts={data.totalActiveAlerts}
        alertSeverityCounts={data.alertSeverityCounts}
        totalResidents={data.totalResidents}
      />

      {/* Two column: alerts table + activity */}
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        {/* Active alerts table */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold" style={{ color: "#111827" }}>
              Active Risk Alerts
            </h2>
            <Link
              href="/alerts"
              className="text-[13px] font-medium hover:underline"
              style={{ color: "#1B2A4A" }}
            >
              View All
            </Link>
          </div>
          <AlertFeed alerts={data.recentAlerts} onAction={handleAlertAction} />
        </div>

        {/* Recent activity */}
        <div>
          <h2 className="mb-3 text-[15px] font-semibold" style={{ color: "#111827" }}>
            Recent Activity
          </h2>
          <div
            className="rounded-lg border bg-white"
            style={{ borderColor: "#E5E7EB" }}
          >
            <div className="divide-y" style={{ borderColor: "#F3F4F6" }}>
              {data.recentAlerts.slice(0, 10).map((alert, i) => (
                <div key={alert.id || i} className="flex items-start gap-3 px-4 py-3">
                  {alert.status === "resolved" ? (
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "#16A34A" }} />
                  ) : alert.severity === "critical" ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "#DC2626" }} />
                  ) : (
                    <Bell className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "#D97706" }} />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px]" style={{ color: "#374151" }}>
                      <span className="font-medium">
                        {alert.resident.firstName} {alert.resident.lastName}
                      </span>{" "}
                      — {alert.riskType.replace("_", " ")}{" "}
                      <span className="capitalize">({alert.severity})</span>
                    </p>
                    <p className="text-[12px]" style={{ color: "#9CA3AF" }}>
                      {timeAgo(alert.detectedAt)}
                    </p>
                  </div>
                </div>
              ))}
              {data.recentAlerts.length === 0 && (
                <div className="px-4 py-6 text-center text-[13px]" style={{ color: "#9CA3AF" }}>
                  No recent activity
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row: charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-lg border bg-white p-4" style={{ borderColor: "#E5E7EB" }}>
          <h2 className="mb-3 text-[15px] font-semibold" style={{ color: "#111827" }}>
            Alert Trend (Last 30 Days)
          </h2>
          <AlertTrendChart data={data.alertTrend} />
        </div>

        <div className="rounded-lg border bg-white p-4" style={{ borderColor: "#E5E7EB" }}>
          <h2 className="mb-3 text-[15px] font-semibold" style={{ color: "#111827" }}>
            Resident Risk Map
          </h2>
          <ResidentHeatmap residents={data.residents} />
        </div>
      </div>
    </div>
  );
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
