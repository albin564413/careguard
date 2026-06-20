import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";

interface ComplianceGap {
  category: string;
  issue: string;
  severity: "high" | "medium" | "low";
  remediation: string;
  affectedResidents?: string[];
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const careHomeId =
    new URL(req.url).searchParams.get("careHomeId") || session.user.careHomeId;

  if (!careHomeId) {
    return NextResponse.json(
      { error: "Care home ID required" },
      { status: 400 }
    );
  }

  const thirtyDaysAgo = subDays(new Date(), 30);
  const sevenDaysAgo = subDays(new Date(), 7);

  const residents = await prisma.resident.findMany({
    where: { careHomeId, status: "active" },
    include: {
      careNotes: {
        orderBy: { timestamp: "desc" },
        take: 1,
        select: { timestamp: true },
      },
      medications: {
        where: { administeredAt: { gte: thirtyDaysAgo } },
        select: { status: true, administeredAt: true },
      },
      fluidIntakes: {
        where: { timestamp: { gte: sevenDaysAgo } },
        select: { timestamp: true },
      },
      mobilityLogs: {
        where: { timestamp: { gte: sevenDaysAgo } },
        select: { timestamp: true, mobilityLevel: true },
      },
      incidents: {
        where: { timestamp: { gte: thirtyDaysAgo } },
        select: {
          timestamp: true,
          actionTaken: true,
          outcome: true,
        },
      },
    },
  });

  const gaps: ComplianceGap[] = [];
  let totalScore = 0;
  const categories = {
    careNotesUpToDate: { score: 0, max: 25 },
    medicationCompleteness: { score: 0, max: 25 },
    incidentReporting: { score: 0, max: 20 },
    fluidMonitoring: { score: 0, max: 15 },
    mobilityMonitoring: { score: 0, max: 15 },
  };

  // 1. Care notes updated within 30 days
  const residentsWithRecentNotes = residents.filter(
    (r) =>
      r.careNotes.length > 0 && r.careNotes[0].timestamp >= thirtyDaysAgo
  );
  const notePercentage =
    residents.length > 0
      ? residentsWithRecentNotes.length / residents.length
      : 1;
  categories.careNotesUpToDate.score = Math.round(notePercentage * 25);

  const residentsWithoutRecentNotes = residents.filter(
    (r) =>
      r.careNotes.length === 0 || r.careNotes[0].timestamp < thirtyDaysAgo
  );
  if (residentsWithoutRecentNotes.length > 0) {
    gaps.push({
      category: "Care Notes",
      issue: `${residentsWithoutRecentNotes.length} resident(s) have no care notes in the last 30 days`,
      severity: "high",
      remediation:
        "Ensure all residents have regular care notes documented at least weekly",
      affectedResidents: residentsWithoutRecentNotes.map(
        (r) => `${r.firstName} ${r.lastName} (Room ${r.roomNumber})`
      ),
    });
  }

  // 2. Medication record completeness
  let totalMeds = 0;
  let completeMeds = 0;
  for (const r of residents) {
    totalMeds += r.medications.length;
    completeMeds += r.medications.filter(
      (m) => m.status === "given"
    ).length;
  }
  const medPercentage = totalMeds > 0 ? completeMeds / totalMeds : 1;
  categories.medicationCompleteness.score = Math.round(medPercentage * 25);

  if (medPercentage < 0.95) {
    gaps.push({
      category: "Medication",
      issue: `Medication administration rate is ${Math.round(medPercentage * 100)}% (target: 95%+)`,
      severity: medPercentage < 0.85 ? "high" : "medium",
      remediation:
        "Review medication refusal reasons and ensure all omissions are documented with reasons",
    });
  }

  // 3. Incident reporting completeness
  const allIncidents = residents.flatMap((r) => r.incidents);
  const completeIncidents = allIncidents.filter(
    (i) => i.actionTaken && i.outcome
  );
  const incidentPercentage =
    allIncidents.length > 0
      ? completeIncidents.length / allIncidents.length
      : 1;
  categories.incidentReporting.score = Math.round(incidentPercentage * 20);

  if (incidentPercentage < 1 && allIncidents.length > 0) {
    gaps.push({
      category: "Incident Reporting",
      issue: `${allIncidents.length - completeIncidents.length} incident(s) missing action taken or outcome`,
      severity: "medium",
      remediation:
        "Complete all incident reports with actions taken and outcomes within 24 hours",
    });
  }

  // 4. Fluid intake recording frequency
  const residentsWithDailyFluids = residents.filter((r) => {
    const days = new Set(
      r.fluidIntakes.map((f) => f.timestamp.toISOString().split("T")[0])
    );
    return days.size >= 5; // At least 5 of last 7 days
  });
  const fluidPercentage =
    residents.length > 0
      ? residentsWithDailyFluids.length / residents.length
      : 1;
  categories.fluidMonitoring.score = Math.round(fluidPercentage * 15);

  if (fluidPercentage < 0.9) {
    gaps.push({
      category: "Fluid Monitoring",
      issue: `${residents.length - residentsWithDailyFluids.length} resident(s) have incomplete fluid intake records`,
      severity: "medium",
      remediation:
        "Record fluid intake for every resident at every meal and between meals",
    });
  }

  // 5. Mobility monitoring (check for at-risk residents)
  const atRiskMobility = residents.filter((r) =>
    r.mobilityLogs.some(
      (m) => m.mobilityLevel === "wheelchair" || m.mobilityLevel === "bedbound"
    )
  );
  const monitoredMobility = atRiskMobility.filter((r) => {
    const days = new Set(
      r.mobilityLogs.map((m) => m.timestamp.toISOString().split("T")[0])
    );
    return days.size >= 5;
  });
  const mobilityPercentage =
    atRiskMobility.length > 0
      ? monitoredMobility.length / atRiskMobility.length
      : 1;
  categories.mobilityMonitoring.score = Math.round(mobilityPercentage * 15);

  if (mobilityPercentage < 1 && atRiskMobility.length > 0) {
    gaps.push({
      category: "Mobility Monitoring",
      issue: `${atRiskMobility.length - monitoredMobility.length} at-risk resident(s) lacking daily mobility assessment`,
      severity: "high",
      remediation:
        "All residents with reduced mobility require daily positioning and mobility assessments",
    });
  }

  totalScore = Object.values(categories).reduce(
    (sum, cat) => sum + cat.score,
    0
  );

  return NextResponse.json({
    careHomeId,
    overallScore: totalScore,
    maxScore: 100,
    categories,
    gaps: gaps.sort((a, b) => {
      const severityOrder = { high: 0, medium: 1, low: 2 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    }),
    totalResidents: residents.length,
    assessedAt: new Date().toISOString(),
  });
}
