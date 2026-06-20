import { prisma } from "@/lib/prisma";
import { runRiskAssessment, RiskAssessment } from "./claudeAnalysis";
import { RiskLevel, AlertSeverity, RiskType, AlertStatus } from "@/generated/prisma/client";
import { sendCriticalAlertNotification } from "@/lib/pushNotifications";

function mapSeverityToAlert(severity: number): AlertSeverity {
  if (severity >= 8) return "critical";
  if (severity >= 6) return "high";
  if (severity >= 4) return "medium";
  return "low";
}

function mapRiskType(type: string): RiskType {
  const mapping: Record<string, RiskType> = {
    dehydration: "dehydration",
    infection: "infection",
    fall: "fall",
    medication: "medication",
    pressure_sore: "pressure_sore",
    deterioration: "deterioration",
    uti: "uti",
  };
  return mapping[type] || "deterioration";
}

function mapHighestRiskLevel(alerts: { severity: AlertSeverity }[]): RiskLevel {
  if (alerts.some((a) => a.severity === "critical")) return "critical";
  if (alerts.some((a) => a.severity === "high")) return "high";
  if (alerts.some((a) => a.severity === "medium")) return "medium";
  return "low";
}

export interface RiskEngineResult {
  residentId: string;
  residentName: string;
  assessments: RiskAssessment[];
  alertsCreated: number;
  errors: string[];
}

export async function runRiskEngineForResident(
  residentId: string
): Promise<RiskEngineResult> {
  const errors: string[] = [];
  const since = new Date(Date.now() - 72 * 60 * 60 * 1000); // 72 hours ago

  const resident = await prisma.resident.findUnique({
    where: { id: residentId },
    include: {
      careNotes: {
        where: { timestamp: { gte: since } },
        orderBy: { timestamp: "desc" },
      },
      medications: {
        where: { administeredAt: { gte: since } },
        orderBy: { administeredAt: "desc" },
      },
      fluidIntakes: {
        where: { timestamp: { gte: since } },
        orderBy: { timestamp: "desc" },
      },
      mobilityLogs: {
        where: { timestamp: { gte: since } },
        orderBy: { timestamp: "desc" },
      },
      vitalsRecords: {
        where: { timestamp: { gte: since } },
        orderBy: { timestamp: "desc" },
      },
      incidents: {
        where: { timestamp: { gte: since } },
        orderBy: { timestamp: "desc" },
      },
    },
  });

  if (!resident) {
    return {
      residentId,
      residentName: "Unknown",
      assessments: [],
      alertsCreated: 0,
      errors: ["Resident not found"],
    };
  }

  const age = Math.floor(
    (Date.now() - new Date(resident.dateOfBirth).getTime()) /
      (365.25 * 24 * 60 * 60 * 1000)
  );

  let assessments: RiskAssessment[] = [];

  try {
    assessments = await runRiskAssessment({
      name: `${resident.firstName} ${resident.lastName}`,
      age,
      knownConditions: resident.knownConditions,
      currentRiskLevel: resident.riskLevel,
      careNotes: resident.careNotes.map((n) => ({
        content: n.content,
        timestamp: n.timestamp.toISOString(),
        noteType: n.noteType,
      })),
      medications: resident.medications.map((m) => ({
        name: m.medicationName,
        status: m.status,
        administeredAt: m.administeredAt?.toISOString() || "",
        notes: m.notes,
      })),
      fluidIntakes: resident.fluidIntakes.map((f) => ({
        amountMl: f.amountMl,
        timestamp: f.timestamp.toISOString(),
        type: f.type,
      })),
      mobilityLogs: resident.mobilityLogs.map((m) => ({
        mobilityLevel: m.mobilityLevel,
        fallRisk: m.fallRisk,
        timestamp: m.timestamp.toISOString(),
        notes: m.notes,
      })),
      vitals: resident.vitalsRecords.map((v) => ({
        temperature: v.temperature,
        bloodPressureSystolic: v.bloodPressureSystolic,
        bloodPressureDiastolic: v.bloodPressureDiastolic,
        heartRate: v.heartRate,
        oxygenSaturation: v.oxygenSaturation,
        respiratoryRate: v.respiratoryRate,
        newsScore: v.newsScore,
        timestamp: v.timestamp.toISOString(),
      })),
      incidents: resident.incidents.map((i) => ({
        type: i.type,
        description: i.description,
        severity: i.severity,
        timestamp: i.timestamp.toISOString(),
        hospitalTransfer: i.hospitalTransfer,
      })),
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    errors.push(`Risk assessment failed: ${errMsg}`);
  }

  // Create alerts for risks with severity >= 5
  let alertsCreated = 0;
  for (const assessment of assessments) {
    if (assessment.severity >= 5) {
      // Check if a similar active alert already exists
      const existingAlert = await prisma.riskAlert.findFirst({
        where: {
          residentId,
          riskType: mapRiskType(assessment.riskType),
          status: { in: ["active", "acknowledged"] },
        },
      });

      if (!existingAlert) {
        const alertSeverity = mapSeverityToAlert(assessment.severity);
        const alert = await prisma.riskAlert.create({
          data: {
            residentId,
            riskType: mapRiskType(assessment.riskType),
            severity: alertSeverity,
            evidence: assessment.evidence as any,
            recommendation: assessment.recommendation,
            status: "active",
          },
        });
        alertsCreated++;

        // Send push notification for critical alerts
        if (alertSeverity === "critical") {
          sendCriticalAlertNotification({
            id: alert.id,
            residentId,
            riskType: alert.riskType,
            severity: alert.severity,
            recommendation: alert.recommendation,
          }).catch((err) => {
            console.error("Failed to send critical alert push notification:", err);
          });
        }
      }
    }
  }

  // Update resident risk level based on active alerts
  const activeAlerts = await prisma.riskAlert.findMany({
    where: {
      residentId,
      status: { in: ["active", "acknowledged"] },
    },
  });

  const newRiskLevel =
    activeAlerts.length > 0 ? mapHighestRiskLevel(activeAlerts) : "low";

  await prisma.resident.update({
    where: { id: residentId },
    data: { riskLevel: newRiskLevel },
  });

  return {
    residentId,
    residentName: `${resident.firstName} ${resident.lastName}`,
    assessments,
    alertsCreated,
    errors,
  };
}

export async function runRiskEngineForAllResidents(
  careHomeId?: string
): Promise<{
  totalResidents: number;
  totalAlertsCreated: number;
  results: RiskEngineResult[];
  startedAt: string;
  completedAt: string;
}> {
  const startedAt = new Date().toISOString();

  const where: any = { status: "active" };
  if (careHomeId) {
    where.careHomeId = careHomeId;
  }

  const residents = await prisma.resident.findMany({
    where,
    select: { id: true },
  });

  const results: RiskEngineResult[] = [];
  let totalAlertsCreated = 0;

  // Process residents sequentially to avoid API rate limits
  for (const resident of residents) {
    const result = await runRiskEngineForResident(resident.id);
    results.push(result);
    totalAlertsCreated += result.alertsCreated;

    // Small delay between residents to respect rate limits
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  return {
    totalResidents: residents.length,
    totalAlertsCreated,
    results,
    startedAt,
    completedAt: new Date().toISOString(),
  };
}

/**
 * Trigger an immediate risk assessment for a single resident.
 * Used when a high-priority care note is submitted or vitals show NEWS2 >= 5.
 */
export async function analyseResidentNow(
  residentId: string
): Promise<RiskEngineResult> {
  return runRiskEngineForResident(residentId);
}
