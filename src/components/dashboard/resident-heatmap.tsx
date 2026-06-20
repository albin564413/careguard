"use client";

import Link from "next/link";
import { useState } from "react";

interface ResidentCell {
  id: string;
  firstName: string;
  lastName: string;
  roomNumber: string;
  riskLevel: string;
  careNotes: { content: string; timestamp: string }[];
  riskAlerts: { riskType: string; severity: string }[];
}

interface ResidentHeatmapProps {
  residents: ResidentCell[];
}

const riskDotColor: Record<string, string> = {
  critical: "#DC2626",
  high: "#EA580C",
  medium: "#D97706",
  low: "#16A34A",
};

export function ResidentHeatmap({ residents }: ResidentHeatmapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12">
      {residents.map((resident) => {
        const isHovered = hoveredId === resident.id;
        const topAlert = resident.riskAlerts[0];

        return (
          <div key={resident.id} className="relative">
            <Link
              href={`/residents/${resident.id}`}
              onMouseEnter={() => setHoveredId(resident.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="flex flex-col items-center justify-center rounded-md border bg-white px-1 py-2 text-center transition-colors hover:bg-[#F9FAFB]"
              style={{ borderColor: "#E5E7EB" }}
            >
              <span
                className="mb-1 inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: riskDotColor[resident.riskLevel] || "#D1D5DB" }}
              />
              <span className="text-[11px] font-medium" style={{ color: "#374151" }}>
                {resident.roomNumber}
              </span>
              <span className="text-[10px]" style={{ color: "#9CA3AF" }}>
                {resident.firstName[0]}{resident.lastName[0]}
              </span>
            </Link>

            {isHovered && (
              <div
                className="absolute left-1/2 top-full z-20 mt-1 w-44 -translate-x-1/2 rounded-md border bg-white p-2.5"
                style={{ borderColor: "#E5E7EB" }}
              >
                <p className="text-[13px] font-medium" style={{ color: "#111827" }}>
                  {resident.firstName} {resident.lastName}
                </p>
                <p className="text-[12px]" style={{ color: "#9CA3AF" }}>
                  Room {resident.roomNumber}
                </p>
                {topAlert && (
                  <p className="mt-1 text-[12px] capitalize" style={{ color: riskDotColor[topAlert.severity] || "#6B7280" }}>
                    {topAlert.riskType.replace("_", " ")}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
