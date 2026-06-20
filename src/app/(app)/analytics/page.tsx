"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  TrendingDown,
  PoundSterling,
  Clock,
  Ambulance,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

interface AnalyticsData {
  avoidableRate: number;
  costSavings: number;
  preventedTransfers: number;
  hospitalTransfers: number;
  riskTypeDistribution: { name: string; value: number }[];
  avgResponseTimeHours: number;
  incidentsByType: Record<string, number>;
  incidentsByShift: Record<string, number>;
  careHomeComparison: {
    name: string;
    residents: number;
    alerts: number;
    transfers: number;
  }[];
  totalAlerts: number;
  resolvedAlerts: number;
}

const CHART_COLORS = ["#1B2A4A", "#D97706", "#6B7280", "#9CA3AF", "#374151", "#E5E7EB"];

export default function AnalyticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/analytics")
        .then((r) => r.json())
        .then(setData)
        .finally(() => setLoading(false));
    }
  }, [status, router]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg" style={{ backgroundColor: "#F3F4F6" }} />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-56 animate-pulse rounded-lg" style={{ backgroundColor: "#F3F4F6" }} />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const incidentData = Object.entries(data.incidentsByType).map(
    ([name, value]) => ({ name: name.replace("_", " "), count: value })
  );

  const shiftData = Object.entries(data.incidentsByShift).map(
    ([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      incidents: value,
    })
  );

  const stats = [
    {
      icon: TrendingDown,
      label: "AVOIDABLE ADMISSION RATE",
      value: `${data.avoidableRate}%`,
      sub: "Alerts resolved before transfer",
      accent: "#16A34A",
    },
    {
      icon: PoundSterling,
      label: "ESTIMATED COST SAVINGS",
      value: `£${data.costSavings.toLocaleString()}`,
      sub: `${data.preventedTransfers} prevented transfers × £3,500`,
      accent: "#1B2A4A",
    },
    {
      icon: Clock,
      label: "AVG RESPONSE TIME",
      value: `${data.avgResponseTimeHours}h`,
      sub: "Alert to resolution",
      accent: undefined,
    },
    {
      icon: Ambulance,
      label: "HOSPITAL TRANSFERS",
      value: `${data.hospitalTransfers}`,
      sub: `Out of ${data.totalAlerts} total alerts`,
      accent: "#DC2626",
    },
  ];

  return (
    <div className="space-y-5">
      <p className="text-[14px]" style={{ color: "#6B7280" }}>
        {session?.user.careHomeName || "All Homes"} — Last 90 Days
      </p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-lg border bg-white px-4 py-4"
            style={{ borderColor: "#E5E7EB" }}
          >
            <div className="flex items-center gap-1.5">
              <s.icon className="h-3.5 w-3.5" style={{ color: "#9CA3AF" }} />
              <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>
                {s.label}
              </span>
            </div>
            <p
              className="mt-1 text-[28px] font-semibold leading-none"
              style={{ color: s.accent || "#111827" }}
            >
              {s.value}
            </p>
            <p className="mt-1 text-[12px]" style={{ color: "#9CA3AF" }}>
              {s.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Risk Type Distribution */}
        <div className="rounded-lg border bg-white p-4" style={{ borderColor: "#E5E7EB" }}>
          <h3 className="mb-3 text-[14px] font-semibold" style={{ color: "#111827" }}>
            Risk Type Distribution
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.riskTypeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.riskTypeDistribution.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ border: "1px solid #E5E7EB", borderRadius: "6px", fontSize: "13px", boxShadow: "none" }}
                />
                <Legend
                  layout="vertical"
                  verticalAlign="middle"
                  align="right"
                  wrapperStyle={{ fontSize: "12px", color: "#6B7280" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Incidents by Shift */}
        <div className="rounded-lg border bg-white p-4" style={{ borderColor: "#E5E7EB" }}>
          <h3 className="mb-3 text-[14px] font-semibold" style={{ color: "#111827" }}>
            Incidents by Shift Period
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shiftData}>
                <CartesianGrid stroke="#F3F4F6" strokeDasharray="none" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#6B7280" }} axisLine={{ stroke: "#E5E7EB" }} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ border: "1px solid #E5E7EB", borderRadius: "6px", fontSize: "13px", boxShadow: "none" }} />
                <Bar dataKey="incidents" fill="#1B2A4A" radius={[3, 3, 0, 0]} name="Incidents" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[12px]" style={{ color: "#9CA3AF" }}>
            Morning: 06:00-14:00 | Afternoon: 14:00-22:00 | Night: 22:00-06:00
          </p>
        </div>

        {/* Incident Types */}
        <div className="rounded-lg border bg-white p-4" style={{ borderColor: "#E5E7EB" }}>
          <h3 className="mb-3 text-[14px] font-semibold" style={{ color: "#111827" }}>
            Incident Types
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incidentData} layout="vertical">
                <CartesianGrid stroke="#F3F4F6" strokeDasharray="none" />
                <XAxis type="number" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={{ stroke: "#E5E7EB" }} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#6B7280" }} width={120} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ border: "1px solid #E5E7EB", borderRadius: "6px", fontSize: "13px", boxShadow: "none" }} />
                <Bar dataKey="count" fill="#D97706" radius={[0, 3, 3, 0]} name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Care Home Comparison */}
        <div className="rounded-lg border bg-white p-4" style={{ borderColor: "#E5E7EB" }}>
          <h3 className="mb-3 text-[14px] font-semibold" style={{ color: "#111827" }}>
            Care Home Comparison
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <thead>
                <tr style={{ borderBottom: "1px solid #E5E7EB" }}>
                  <th className="pb-2 text-left text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>Home</th>
                  <th className="pb-2 text-right text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>Residents</th>
                  <th className="pb-2 text-right text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>Alerts</th>
                  <th className="pb-2 text-right text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>Transfers</th>
                </tr>
              </thead>
              <tbody>
                {data.careHomeComparison.map((home) => (
                  <tr key={home.name} style={{ borderBottom: "1px solid #F3F4F6" }}>
                    <td className="py-2.5 font-medium" style={{ color: "#111827" }}>{home.name}</td>
                    <td className="py-2.5 text-right" style={{ color: "#374151" }}>{home.residents}</td>
                    <td className="py-2.5 text-right" style={{ color: "#D97706" }}>{home.alerts}</td>
                    <td className="py-2.5 text-right" style={{ color: "#DC2626" }}>{home.transfers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
