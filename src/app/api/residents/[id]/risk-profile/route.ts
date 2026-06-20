import { NextRequest, NextResponse } from "next/server";
import { resolveAuth } from "@/lib/mobileAuth";
import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await resolveAuth(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const { id } = await params;
  const ninetyDaysAgo = subDays(new Date(), 90);
  const thirtyDaysAgo = subDays(new Date(), 30);
  const sevenDaysAgo = subDays(new Date(), 7);

  const resident = await prisma.resident.findUnique({
    where: { id },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      dateOfBirth: true,
      riskLevel: true,
      knownConditions: true,
      roomNumber: true,
    },
  });

  if (!resident) {
    return NextResponse.json({ error: "Resident not found" }, { status: 404 });
  }

  // Parallel data fetches
  const [
    alertTimeline,
    fluidIntakes,
    medications,
    mobilityLogs,
    vitals,
    recentNotes,
    incidents,
    activeAlerts,
  ] = await Promise.all([
    // Risk alerts over 90 days
    prisma.riskAlert.findMany({
      where: { residentId: id, detectedAt: { gte: ninetyDaysAgo } },
      orderBy: { detectedAt: "asc" },
    }),
    // Fluid intake last 7 days
    prisma.fluidIntake.findMany({
      where: { residentId: id, timestamp: { gte: sevenDaysAgo } },
      orderBy: { timestamp: "asc" },
    }),
    // Medication records last 30 days
    prisma.medicationRecord.findMany({
      where: { residentId: id, administeredAt: { gte: thirtyDaysAgo } },
      orderBy: { administeredAt: "desc" },
    }),
    // Mobility logs last 30 days
    prisma.mobilityLog.findMany({
      where: { residentId: id, timestamp: { gte: thirtyDaysAgo } },
      orderBy: { timestamp: "asc" },
    }),
    // Vitals last 30 days
    prisma.vitalsRecord.findMany({
      where: { residentId: id, timestamp: { gte: thirtyDaysAgo } },
      orderBy: { timestamp: "asc" },
    }),
    // Recent care notes with AI flags
    prisma.careNote.findMany({
      where: { residentId: id, timestamp: { gte: thirtyDaysAgo } },
      orderBy: { timestamp: "desc" },
      take: 30,
      include: { author: { select: { name: true } } },
    }),
    // Incidents
    prisma.incident.findMany({
      where: { residentId: id },
      orderBy: { timestamp: "desc" },
      include: { reporter: { select: { name: true } } },
    }),
    // Active alerts
    prisma.riskAlert.findMany({
      where: {
        residentId: id,
        status: { in: ["active", "acknowledged"] },
      },
      orderBy: { severity: "desc" },
    }),
  ]);

  // Calculate daily fluid totals
  const dailyFluids: Record<string, number> = {};
  for (const intake of fluidIntakes) {
    const day = intake.timestamp.toISOString().split("T")[0];
    dailyFluids[day] = (dailyFluids[day] || 0) + intake.amountMl;
  }

  // Calculate medication adherence
  const totalMeds = medications.length;
  const givenMeds = medications.filter((m) => m.status === "given").length;
  const medicationAdherence =
    totalMeds > 0 ? Math.round((givenMeds / totalMeds) * 100) : 100;

  // Hospital transfers
  const hospitalTransfers = incidents.filter((i) => i.hospitalTransfer);

  return NextResponse.json({
    resident,
    alertTimeline,
    activeAlerts,
    dailyFluids,
    medicationAdherence,
    medications,
    mobilityLogs,
    vitals,
    recentNotes,
    incidents,
    hospitalTransfers,
  });
}
