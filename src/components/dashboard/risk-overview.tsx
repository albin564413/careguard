"use client";

interface RiskOverviewProps {
  riskCounts: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  totalActiveAlerts: number;
  alertSeverityCounts: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  totalResidents: number;
}

const dotColor: Record<string, string> = {
  critical: "#DC2626",
  high: "#EA580C",
  medium: "#D97706",
  low: "#16A34A",
};

export function RiskOverview(props: RiskOverviewProps) {
  const cards = [
    {
      label: "CRITICAL",
      value: props.riskCounts.critical,
      dotLabel: "Critical",
      dot: dotColor.critical,
      alerts: props.alertSeverityCounts.critical,
    },
    {
      label: "HIGH RISK",
      value: props.riskCounts.high,
      dotLabel: "High",
      dot: dotColor.high,
      alerts: props.alertSeverityCounts.high,
    },
    {
      label: "MEDIUM RISK",
      value: props.riskCounts.medium,
      dotLabel: "Medium",
      dot: dotColor.medium,
      alerts: props.alertSeverityCounts.medium,
    },
    {
      label: "LOW RISK",
      value: props.riskCounts.low,
      dotLabel: "Low",
      dot: dotColor.low,
      alerts: props.alertSeverityCounts.low,
    },
    {
      label: "TOTAL RESIDENTS",
      value: props.totalResidents,
      dotLabel: null,
      dot: null,
      alerts: null,
    },
    {
      label: "ACTIVE ALERTS",
      value: props.totalActiveAlerts,
      dotLabel: null,
      dot: null,
      alerts: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-lg border bg-white p-5"
          style={{ borderColor: "#E5E7EB" }}
        >
          <div className="flex items-center justify-between">
            <p
              className="text-[12px] font-medium uppercase tracking-wider"
              style={{ color: "#6B7280" }}
            >
              {card.label}
            </p>
            {card.alerts != null && card.alerts > 0 && (
              <span
                className="rounded-full px-1.5 py-0.5 text-[11px] font-medium"
                style={{ backgroundColor: "#F3F4F6", color: "#6B7280" }}
              >
                {card.alerts} alert{card.alerts !== 1 ? "s" : ""}
              </span>
            )}
          </div>
          <p
            className="mt-2 text-[32px] font-semibold leading-none"
            style={{ color: "#111827" }}
          >
            {card.value}
          </p>
          {card.dot && card.dotLabel && (
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: card.dot }}
              />
              <span className="text-[13px]" style={{ color: "#6B7280" }}>
                {card.dotLabel}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
