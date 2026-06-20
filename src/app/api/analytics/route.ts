import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const careHomeId =
    new URL(req.url).searchParams.get("careHomeId") || session.user.careHomeId;
  const ninetyDaysAgo = subDays(new Date(), 90);

  const residentFilter: any = careHomeId ? { careHomeId } : {};

  const [
    allAlerts,
    incidents,
    riskTypeBreakdown,
    careHomes,
  ] = await Promise.all([
    prisma.riskAlert.findMany({
      where: {
        detectedAt: { gte: ninetyDaysAgo },
        ...(careHomeId ? { resident: { careHomeId } } : {}),
      },
      select: {
        status: true,
        severity: true,
        riskType: true,
        detectedAt: true,
        resolvedAt: true,
        createdAt: true,
      },
    }),
    prisma.incident.findMany({
      where: {
        timestamp: { gte: ninetyDaysAgo },
        ...(careHomeId ? { resident: { careHomeId } } : {}),
      },
      select: {
        type: true,
        severity: true,
        hospitalTransfer: true,
        timestamp: true,
      },
    }),
    prisma.riskAlert.groupBy({
      by: ["riskType"],
      where: {
        detectedAt: { gte: ninetyDaysAgo },
        ...(careHomeId ? { resident: { careHomeId } } : {}),
      },
      _count: true,
    }),
    prisma.careHome.findMany({
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            residents: { where: { status: "active" } },
          },
        },
      },
    }),
  ]);

  // Avoidable admission rate
  const resolvedAlerts = allAlerts.filter((a) => a.status === "resolved");
  const hospitalTransfers = incidents.filter((i) => i.hospitalTransfer);
  const totalAlerts = allAlerts.length;
  const preventedTransfers = Math.max(0, resolvedAlerts.length - hospitalTransfers.length);
  const avoidableRate =
    totalAlerts > 0
      ? Math.round((preventedTransfers / Math.max(1, totalAlerts)) * 100)
      : 0;

  // Cost savings estimate (£3,500 per prevented transfer)
  const costSavings = preventedTransfers * 3500;

  // Risk type distribution
  const riskTypeDistribution = riskTypeBreakdown.map((item) => ({
    name: item.riskType.replace("_", " "),
    value: item._count,
  }));

  // Alert response time
  const responseTimes: number[] = [];
  for (const alert of allAlerts) {
    if (alert.resolvedAt) {
      const responseMs =
        new Date(alert.resolvedAt).getTime() -
        new Date(alert.detectedAt).getTime();
      responseTimes.push(responseMs / (60 * 60 * 1000)); // Convert to hours
    }
  }
  const avgResponseTime =
    responseTimes.length > 0
      ? Math.round(
          (responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length) *
            10
        ) / 10
      : 0;

  // Incident breakdown by type
  const incidentsByType: Record<string, number> = {};
  for (const incident of incidents) {
    incidentsByType[incident.type] =
      (incidentsByType[incident.type] || 0) + 1;
  }

  // Care home comparison
  const careHomeComparison = await Promise.all(
    careHomes.map(async (ch) => {
      const alertCount = await prisma.riskAlert.count({
        where: {
          resident: { careHomeId: ch.id },
          detectedAt: { gte: ninetyDaysAgo },
        },
      });
      const transferCount = await prisma.incident.count({
        where: {
          resident: { careHomeId: ch.id },
          hospitalTransfer: true,
          timestamp: { gte: ninetyDaysAgo },
        },
      });
      return {
        name: ch.name,
        residents: ch._count.residents,
        alerts: alertCount,
        transfers: transferCount,
      };
    })
  );

  // Staffing intelligence: incidents by shift period
  const incidentsByShift: Record<string, number> = {
    morning: 0,
    afternoon: 0,
    night: 0,
  };
  for (const incident of incidents) {
    const hour = new Date(incident.timestamp).getHours();
    if (hour >= 6 && hour < 14) incidentsByShift.morning++;
    else if (hour >= 14 && hour < 22) incidentsByShift.afternoon++;
    else incidentsByShift.night++;
  }

  return NextResponse.json({
    avoidableRate,
    costSavings,
    preventedTransfers,
    hospitalTransfers: hospitalTransfers.length,
    riskTypeDistribution,
    avgResponseTimeHours: avgResponseTime,
    incidentsByType,
    incidentsByShift,
    careHomeComparison,
    totalAlerts,
    resolvedAlerts: resolvedAlerts.length,
    period: "90 days",
  });
}
