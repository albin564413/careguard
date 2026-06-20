"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getAge } from "@/lib/utils";
import { Search, ChevronUp, ChevronDown } from "lucide-react";

interface Resident {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  roomNumber: string;
  riskLevel: string;
  status: string;
  knownConditions: string[];
  careHome: { name: string };
  riskAlerts: { riskType: string; severity: string }[];
  _count: { careNotes: number; incidents: number };
}

const riskDot: Record<string, string> = {
  critical: "#DC2626",
  high: "#EA580C",
  medium: "#D97706",
  low: "#16A34A",
};

const riskOrder: Record<string, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

type SortKey = "name" | "room" | "age" | "risk" | "alerts";

export default function ResidentsPage() {
  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const [residents, setResidents] = useState<Resident[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("");
  const [sortKey, setSortKey] = useState<SortKey>("risk");
  const [sortAsc, setSortAsc] = useState(true);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (authStatus === "authenticated") {
      fetchResidents();
    }
  }, [authStatus, router]);

  async function fetchResidents() {
    try {
      const res = await fetch("/api/residents");
      if (res.ok) {
        setResidents(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  const filtered = residents
    .filter((r) => {
      const matchesSearch =
        !search ||
        `${r.firstName} ${r.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
        r.roomNumber.toLowerCase().includes(search.toLowerCase());
      const matchesRisk = !riskFilter || r.riskLevel === riskFilter;
      return matchesSearch && matchesRisk;
    })
    .sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name":
          cmp = `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`);
          break;
        case "room":
          cmp = a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true });
          break;
        case "age":
          cmp = getAge(b.dateOfBirth) - getAge(a.dateOfBirth);
          break;
        case "risk":
          cmp = (riskOrder[a.riskLevel] ?? 4) - (riskOrder[b.riskLevel] ?? 4);
          break;
        case "alerts":
          cmp = b.riskAlerts.length - a.riskAlerts.length;
          break;
      }
      return sortAsc ? cmp : -cmp;
    });

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return null;
    return sortAsc ? (
      <ChevronUp className="inline h-3 w-3" />
    ) : (
      <ChevronDown className="inline h-3 w-3" />
    );
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="h-11 animate-pulse rounded-md" style={{ backgroundColor: "#F3F4F6" }} />
        ))}
      </div>
    );
  }

  const riskFilters = [
    { value: "", label: "All" },
    { value: "critical", label: "Critical" },
    { value: "high", label: "High" },
    { value: "medium", label: "Medium" },
    { value: "low", label: "Low" },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-[14px]" style={{ color: "#6B7280" }}>
          Total: {residents.length} residents
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: "#9CA3AF" }}
          />
          <input
            type="text"
            placeholder="Search by name or room..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-full rounded-md border pl-9 pr-3 text-[13px]"
            style={{ borderColor: "#E5E7EB", color: "#374151" }}
          />
        </div>
        <div className="flex gap-1.5">
          {riskFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setRiskFilter(f.value)}
              className="rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors"
              style={
                riskFilter === f.value
                  ? { backgroundColor: "#1B2A4A", color: "#FFFFFF", borderColor: "#1B2A4A" }
                  : { borderColor: "#E5E7EB", color: "#6B7280" }
              }
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-white" style={{ borderColor: "#E5E7EB" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead className="sticky top-0 bg-white">
              <tr style={{ borderBottom: "1px solid #E5E7EB" }}>
                <th className="w-8 px-4 py-2.5"></th>
                <th
                  className="cursor-pointer px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider"
                  style={{ color: "#6B7280" }}
                  onClick={() => handleSort("name")}
                >
                  Name <SortIcon col="name" />
                </th>
                <th
                  className="cursor-pointer px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider"
                  style={{ color: "#6B7280" }}
                  onClick={() => handleSort("room")}
                >
                  Room <SortIcon col="room" />
                </th>
                <th
                  className="hidden cursor-pointer px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider sm:table-cell"
                  style={{ color: "#6B7280" }}
                  onClick={() => handleSort("age")}
                >
                  Age <SortIcon col="age" />
                </th>
                <th
                  className="cursor-pointer px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider"
                  style={{ color: "#6B7280" }}
                  onClick={() => handleSort("alerts")}
                >
                  Active Alerts <SortIcon col="alerts" />
                </th>
                <th
                  className="hidden px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider md:table-cell"
                  style={{ color: "#6B7280" }}
                >
                  Notes
                </th>
                <th
                  className="cursor-pointer px-4 py-2.5 text-left text-[12px] font-medium uppercase tracking-wider"
                  style={{ color: "#6B7280" }}
                  onClick={() => handleSort("risk")}
                >
                  Risk <SortIcon col="risk" />
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr
                  key={r.id}
                  className="cursor-pointer transition-colors hover:bg-[#F9FAFB]"
                  style={{
                    borderBottom: "1px solid #F3F4F6",
                    backgroundColor: i % 2 === 1 ? "#FAFAFA" : undefined,
                  }}
                  onClick={() => router.push(`/residents/${r.id}`)}
                >
                  <td className="px-4 py-2.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: riskDot[r.riskLevel] || "#D1D5DB" }}
                    />
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="font-medium" style={{ color: "#111827" }}>
                      {r.firstName} {r.lastName}
                    </span>
                  </td>
                  <td className="px-4 py-2.5" style={{ color: "#6B7280" }}>
                    {r.roomNumber}
                  </td>
                  <td className="hidden px-4 py-2.5 sm:table-cell" style={{ color: "#6B7280" }}>
                    {getAge(r.dateOfBirth)}
                  </td>
                  <td className="px-4 py-2.5">
                    {r.riskAlerts.length > 0 ? (
                      <span className="text-[13px] font-medium" style={{ color: "#DC2626" }}>
                        {r.riskAlerts.length}
                      </span>
                    ) : (
                      <span style={{ color: "#D1D5DB" }}>—</span>
                    )}
                  </td>
                  <td className="hidden px-4 py-2.5 md:table-cell" style={{ color: "#6B7280" }}>
                    {r._count.careNotes}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className="inline-block rounded-full px-2 py-0.5 text-[12px] font-medium capitalize"
                      style={{
                        backgroundColor:
                          r.riskLevel === "critical" ? "#FEE2E2"
                          : r.riskLevel === "high" ? "#FFEDD5"
                          : r.riskLevel === "medium" ? "#FEF3C7"
                          : "#DCFCE7",
                        color: riskDot[r.riskLevel] || "#6B7280",
                      }}
                    >
                      {r.riskLevel}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[13px]" style={{ color: "#9CA3AF" }}>
                    No residents found matching your filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
