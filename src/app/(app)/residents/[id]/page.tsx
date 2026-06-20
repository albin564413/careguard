"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  cn,
  formatDateUK,
  formatDateTimeUK,
  getAge,
} from "@/lib/utils";
import {
  ArrowLeft,
  Droplets,
  Pill,
  Activity,
  Ambulance,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

interface RiskProfile {
  resident: {
    id: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    riskLevel: string;
    knownConditions: string[];
    roomNumber: string;
  };
  alertTimeline: any[];
  activeAlerts: any[];
  dailyFluids: Record<string, number>;
  medicationAdherence: number;
  medications: any[];
  mobilityLogs: any[];
  vitals: any[];
  recentNotes: any[];
  incidents: any[];
  hospitalTransfers: any[];
}

const riskBadge: Record<string, { bg: string; text: string }> = {
  critical: { bg: "#FEE2E2", text: "#DC2626" },
  high: { bg: "#FFEDD5", text: "#EA580C" },
  medium: { bg: "#FEF3C7", text: "#D97706" },
  low: { bg: "#DCFCE7", text: "#16A34A" },
};

const severityBorder: Record<string, string> = {
  critical: "#DC2626",
  high: "#EA580C",
  medium: "#D97706",
  low: "#16A34A",
};

export default function ResidentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<RiskProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetch(`/api/residents/${id}/risk-profile`)
        .then((r) => r.json())
        .then(setProfile)
        .finally(() => setLoading(false));
    }
  }, [status, id, router]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-32 animate-pulse rounded" style={{ backgroundColor: "#F3F4F6" }} />
        <div className="h-24 animate-pulse rounded-lg" style={{ backgroundColor: "#F3F4F6" }} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg" style={{ backgroundColor: "#F3F4F6" }} />
          ))}
        </div>
      </div>
    );
  }

  if (!profile) return <p style={{ color: "#6B7280" }}>Resident not found</p>;

  const { resident } = profile;
  const badge = riskBadge[resident.riskLevel] || riskBadge.low;

  const fluidData = Object.entries(profile.dailyFluids)
    .map(([date, total]) => ({ date: date.slice(5), total }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const vitalsData = profile.vitals.map((v) => ({
    date: new Date(v.timestamp).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }),
    newsScore: v.newsScore,
  }));

  const mobilityData = profile.mobilityLogs.map((m) => ({
    date: new Date(m.timestamp).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }),
    fallRisk: m.fallRisk,
  }));

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "notes", label: "Care Notes" },
    { id: "medications", label: "Medications" },
    { id: "incidents", label: "Incidents" },
  ];

  return (
    <div className="space-y-5">
      <Link
        href="/residents"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium hover:underline"
        style={{ color: "#6B7280" }}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Residents
      </Link>

      {/* Header card */}
      <div
        className="flex flex-col gap-4 rounded-lg border bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderColor: "#E5E7EB" }}
      >
        <div className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[16px] font-semibold text-white"
            style={{ backgroundColor: "#1B2A4A" }}
          >
            {resident.firstName[0]}{resident.lastName[0]}
          </div>
          <div>
            <h2 className="text-[20px] font-semibold" style={{ color: "#111827" }}>
              {resident.firstName} {resident.lastName}
            </h2>
            <div className="mt-0.5 flex flex-wrap gap-x-4 gap-y-0.5 text-[13px]" style={{ color: "#6B7280" }}>
              <span>Age {getAge(resident.dateOfBirth)}</span>
              <span>Room {resident.roomNumber}</span>
              <span>DOB: {formatDateUK(resident.dateOfBirth)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="rounded-full px-3 py-1 text-[13px] font-medium capitalize"
            style={{ backgroundColor: badge.bg, color: badge.text }}
          >
            {resident.riskLevel} risk
          </span>
          <Link
            href="/care-notes/new"
            className="rounded-md px-3 py-1.5 text-[13px] font-medium text-white"
            style={{ backgroundColor: "#1B2A4A" }}
          >
            Add Note
          </Link>
        </div>
      </div>

      {/* Active alerts */}
      {profile.activeAlerts.length > 0 && (
        <div className="space-y-2">
          <h3 className="flex items-center gap-2 text-[15px] font-semibold" style={{ color: "#111827" }}>
            <AlertTriangle className="h-4 w-4" style={{ color: "#DC2626" }} />
            Active Alerts ({profile.activeAlerts.length})
          </h3>
          {profile.activeAlerts.map((alert) => (
            <div
              key={alert.id}
              className="rounded-lg border-l-4 border bg-white p-3"
              style={{
                borderLeftColor: severityBorder[alert.severity] || "#E5E7EB",
                borderTopColor: "#E5E7EB",
                borderRightColor: "#E5E7EB",
                borderBottomColor: "#E5E7EB",
              }}
            >
              <div className="flex items-center gap-2 text-[13px]">
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-medium capitalize"
                  style={{
                    backgroundColor: (riskBadge[alert.severity] || riskBadge.low).bg,
                    color: (riskBadge[alert.severity] || riskBadge.low).text,
                  }}
                >
                  {alert.severity}
                </span>
                <span className="font-medium capitalize" style={{ color: "#374151" }}>
                  {alert.riskType.replace("_", " ")}
                </span>
                <span style={{ color: "#9CA3AF" }}>{formatDateTimeUK(alert.detectedAt)}</span>
              </div>
              <p className="mt-1 text-[13px]" style={{ color: "#6B7280" }}>
                {alert.recommendation}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            icon: Droplets,
            label: "TODAY'S FLUIDS",
            value: `${fluidData.length > 0 ? fluidData[fluidData.length - 1].total : 0}`,
            unit: "ml",
            sub: "Target: 1500ml",
          },
          {
            icon: Pill,
            label: "MED ADHERENCE",
            value: `${profile.medicationAdherence}`,
            unit: "%",
            sub: "Last 30 days",
          },
          {
            icon: Activity,
            label: "FALL RISK",
            value: mobilityData.length > 0 ? `${mobilityData[mobilityData.length - 1].fallRisk}` : "N/A",
            unit: "/5",
            sub: "Current score",
          },
          {
            icon: Ambulance,
            label: "HOSPITAL TRANSFERS",
            value: `${profile.hospitalTransfers.length}`,
            unit: "",
            sub: "All time",
          },
        ].map(({ icon: Icon, label, value, unit, sub }) => (
          <div
            key={label}
            className="rounded-lg border bg-white px-4 py-3"
            style={{ borderColor: "#E5E7EB" }}
          >
            <div className="flex items-center gap-1.5">
              <Icon className="h-3.5 w-3.5" style={{ color: "#9CA3AF" }} />
              <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>
                {label}
              </span>
            </div>
            <p className="mt-1 text-[24px] font-semibold leading-none" style={{ color: "#111827" }}>
              {value}
              {unit && <span className="text-[13px] font-normal" style={{ color: "#9CA3AF" }}>{unit}</span>}
            </p>
            <p className="mt-0.5 text-[12px]" style={{ color: "#9CA3AF" }}>{sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-white p-4" style={{ borderColor: "#E5E7EB" }}>
          <h3 className="mb-3 text-[14px] font-semibold" style={{ color: "#111827" }}>
            Fluid Intake (Last 7 Days)
          </h3>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fluidData}>
                <CartesianGrid stroke="#F3F4F6" strokeDasharray="none" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={{ stroke: "#E5E7EB" }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ border: "1px solid #E5E7EB", borderRadius: "6px", fontSize: "13px", boxShadow: "none" }} />
                <ReferenceLine y={1500} stroke="#DC2626" strokeDasharray="3 3" label={{ value: "Target", position: "right", fontSize: 10, fill: "#DC2626" }} />
                <Bar dataKey="total" fill="#1B2A4A" radius={[3, 3, 0, 0]} name="ml" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border bg-white p-4" style={{ borderColor: "#E5E7EB" }}>
          <h3 className="mb-3 text-[14px] font-semibold" style={{ color: "#111827" }}>
            NEWS2 Score Trend
          </h3>
          <div className="h-44">
            {vitalsData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={vitalsData}>
                  <CartesianGrid stroke="#F3F4F6" strokeDasharray="none" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={{ stroke: "#E5E7EB" }} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} domain={[0, 15]} />
                  <Tooltip contentStyle={{ border: "1px solid #E5E7EB", borderRadius: "6px", fontSize: "13px", boxShadow: "none" }} />
                  <ReferenceLine y={5} stroke="#EA580C" strokeDasharray="3 3" />
                  <ReferenceLine y={7} stroke="#DC2626" strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="newsScore" stroke="#1B2A4A" strokeWidth={2} dot={{ r: 3, fill: "#1B2A4A" }} name="NEWS2" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-[13px]" style={{ color: "#9CA3AF" }}>
                No vitals data available
              </div>
            )}
          </div>
        </div>

        <div className="rounded-lg border bg-white p-4" style={{ borderColor: "#E5E7EB" }}>
          <h3 className="mb-3 text-[14px] font-semibold" style={{ color: "#111827" }}>
            Mobility Trend
          </h3>
          <div className="h-44">
            {mobilityData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mobilityData}>
                  <CartesianGrid stroke="#F3F4F6" strokeDasharray="none" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={{ stroke: "#E5E7EB" }} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} />
                  <Tooltip contentStyle={{ border: "1px solid #E5E7EB", borderRadius: "6px", fontSize: "13px", boxShadow: "none" }} />
                  <Line type="monotone" dataKey="fallRisk" stroke="#DC2626" strokeWidth={2} dot={{ r: 3, fill: "#DC2626" }} name="Fall Risk" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-[13px]" style={{ color: "#9CA3AF" }}>
                No mobility data available
              </div>
            )}
          </div>
        </div>

        <div className="rounded-lg border bg-white p-4" style={{ borderColor: "#E5E7EB" }}>
          <h3 className="mb-3 text-[14px] font-semibold" style={{ color: "#111827" }}>
            Risk Alert Timeline (90 Days)
          </h3>
          <div className="max-h-44 space-y-1.5 overflow-y-auto">
            {profile.alertTimeline.length > 0 ? (
              profile.alertTimeline.map((alert) => (
                <div key={alert.id} className="flex items-center gap-2 text-[13px]">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: severityBorder[alert.severity] || "#D1D5DB" }}
                  />
                  <span style={{ color: "#9CA3AF" }} className="whitespace-nowrap">
                    {formatDateUK(alert.detectedAt)}
                  </span>
                  <span className="truncate capitalize" style={{ color: "#374151" }}>
                    {alert.riskType.replace("_", " ")}
                  </span>
                  <span
                    className="ml-auto text-[12px] capitalize"
                    style={{ color: alert.status === "resolved" ? "#16A34A" : alert.status === "active" ? "#DC2626" : "#9CA3AF" }}
                  >
                    {alert.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-[13px]" style={{ color: "#9CA3AF" }}>No alerts in last 90 days</p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="rounded-lg border bg-white" style={{ borderColor: "#E5E7EB" }}>
        <div className="flex overflow-x-auto" style={{ borderBottom: "1px solid #E5E7EB" }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="whitespace-nowrap px-5 py-3 text-[14px] font-medium transition-colors"
              style={
                activeTab === tab.id
                  ? { color: "#1B2A4A", borderBottom: "2px solid #1B2A4A" }
                  : { color: "#6B7280" }
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {activeTab === "overview" && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div>
                <h3 className="mb-3 text-[14px] font-semibold" style={{ color: "#111827" }}>
                  Recent Care Notes
                </h3>
                <div className="space-y-2">
                  {profile.recentNotes.slice(0, 5).map((note) => (
                    <div key={note.id} className="rounded-md border p-3" style={{ borderColor: "#E5E7EB" }}>
                      <div className="flex flex-wrap gap-2 text-[12px]" style={{ color: "#9CA3AF" }}>
                        <span>{formatDateTimeUK(note.timestamp)}</span>
                        <span className="capitalize">{note.noteType}</span>
                        <span>by {note.author.name}</span>
                        {note.sentiment === "concerning" && (
                          <span className="rounded px-1.5 py-0.5 text-[11px] font-medium" style={{ backgroundColor: "#FEE2E2", color: "#DC2626" }}>
                            Concerning
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[14px] leading-relaxed" style={{ color: "#374151" }}>
                        {note.content}
                      </p>
                      {note.flaggedKeywords?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {note.flaggedKeywords.map((kw: string) => (
                            <span key={kw} className="rounded px-1.5 py-0.5 text-[11px] font-medium" style={{ backgroundColor: "#FEF3C7", color: "#D97706" }}>
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="mb-3 text-[14px] font-semibold" style={{ color: "#111827" }}>
                  Resident Details
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-[12px] font-medium uppercase tracking-wider" style={{ color: "#9CA3AF" }}>Known Conditions</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {resident.knownConditions.length > 0 ? resident.knownConditions.map((c) => (
                        <span key={c} className="rounded border px-2 py-0.5 text-[12px]" style={{ borderColor: "#E5E7EB", color: "#374151" }}>
                          {c}
                        </span>
                      )) : <span className="text-[13px]" style={{ color: "#9CA3AF" }}>None recorded</span>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "notes" && (
            <div className="space-y-2">
              {profile.recentNotes.map((note) => (
                <div key={note.id} className="rounded-md border p-3" style={{ borderColor: "#E5E7EB" }}>
                  <div className="flex flex-wrap gap-2 text-[12px]" style={{ color: "#9CA3AF" }}>
                    <span>{formatDateTimeUK(note.timestamp)}</span>
                    <span className="capitalize">{note.noteType}</span>
                    <span>by {note.author.name}</span>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-relaxed" style={{ color: "#374151" }}>
                    {note.content}
                  </p>
                  {note.flaggedKeywords?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {note.flaggedKeywords.map((kw: string) => (
                        <span key={kw} className="rounded px-1.5 py-0.5 text-[11px] font-medium" style={{ backgroundColor: "#FEF3C7", color: "#D97706" }}>
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === "medications" && (
            <div className="overflow-x-auto">
              <table className="w-full text-[14px]">
                <thead>
                  <tr style={{ borderBottom: "1px solid #E5E7EB" }}>
                    <th className="pb-2 pr-4 text-left text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>Medication</th>
                    <th className="pb-2 pr-4 text-left text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>Dosage</th>
                    <th className="pb-2 pr-4 text-left text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>Status</th>
                    <th className="pb-2 pr-4 text-left text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>Time</th>
                    <th className="pb-2 text-left text-[12px] font-medium uppercase tracking-wider" style={{ color: "#6B7280" }}>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.medications.slice(0, 30).map((med) => (
                    <tr key={med.id} style={{ borderBottom: "1px solid #F3F4F6" }}>
                      <td className="py-2 pr-4" style={{ color: "#374151" }}>{med.medicationName}</td>
                      <td className="py-2 pr-4" style={{ color: "#6B7280" }}>{med.dosage}</td>
                      <td className="py-2 pr-4">
                        <span
                          className="rounded px-1.5 py-0.5 text-[12px] font-medium capitalize"
                          style={{
                            backgroundColor: med.status === "given" ? "#DCFCE7" : med.status === "refused" ? "#FEE2E2" : "#FEF3C7",
                            color: med.status === "given" ? "#16A34A" : med.status === "refused" ? "#DC2626" : "#D97706",
                          }}
                        >
                          {med.status}
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-[13px]" style={{ color: "#9CA3AF" }}>
                        {med.administeredAt ? formatDateTimeUK(med.administeredAt) : "—"}
                      </td>
                      <td className="py-2 text-[13px]" style={{ color: "#9CA3AF" }}>
                        {med.notes || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "incidents" && (
            <div className="space-y-2">
              {profile.incidents.length > 0 ? (
                profile.incidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="rounded-md border-l-4 border p-3"
                    style={{
                      borderLeftColor: inc.hospitalTransfer ? "#DC2626" : "#E5E7EB",
                      borderTopColor: "#E5E7EB",
                      borderRightColor: "#E5E7EB",
                      borderBottomColor: "#E5E7EB",
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-medium capitalize"
                        style={{
                          backgroundColor: (riskBadge[inc.severity] || riskBadge.low).bg,
                          color: (riskBadge[inc.severity] || riskBadge.low).text,
                        }}
                      >
                        {inc.severity}
                      </span>
                      <span className="text-[13px] font-medium capitalize" style={{ color: "#374151" }}>
                        {inc.type.replace("_", " ")}
                      </span>
                      {inc.hospitalTransfer && (
                        <span className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium" style={{ backgroundColor: "#FEE2E2", color: "#DC2626" }}>
                          <Ambulance className="h-3 w-3" />
                          Hospital Transfer
                        </span>
                      )}
                      <span className="ml-auto text-[12px]" style={{ color: "#9CA3AF" }}>
                        {formatDateTimeUK(inc.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-[14px]" style={{ color: "#374151" }}>{inc.description}</p>
                    {inc.actionTaken && (
                      <p className="mt-1 text-[12px]" style={{ color: "#6B7280" }}>
                        <strong>Action:</strong> {inc.actionTaken}
                      </p>
                    )}
                    {inc.outcome && (
                      <p className="text-[12px]" style={{ color: "#6B7280" }}>
                        <strong>Outcome:</strong> {inc.outcome}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-[13px]" style={{ color: "#9CA3AF" }}>No incidents recorded</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
