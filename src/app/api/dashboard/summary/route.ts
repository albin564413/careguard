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

  const careHomeId = new URL(req.url).searchParams.get("careHomeId") || session.user.careHomeId;
  const residentFilter: any = careHomeId ? { careHomeId } : {};
  const thirtyDaysAgo = subDays(new Date(), 30);

  const [
    riskLevelCounts,
    activeAlertsBySeverity,
    alertTrend,
    totalResidents,
    recentAlerts,
    residents,
  ] = await Promise.all([
    // Residents by risk level
    prisma.resident.groupBy({
      by: ["riskLevel"],
      where: { ...residentFilter, status: "active" },
      _count: true,
    }),
    // Active alerts by severity
    prisma.riskAlert.groupBy({
      by: ["severity"],
      where: {
        status: { in: ["active", "acknowledged"] },
        ...(careHomeId ? { resident: { careHomeId } } : {}),
      },
      _count: true,
    }),
    // Alerts per day last 30 days
    prisma.riskAlert.findMany({
      where: {
        detectedAt: { gte: thirtyDaysAgo },
        ...(careHomeId ? { resident: { careHomeId } } : {}),
      },
      select: { detectedAt: true, severity: true },
      orderBy: { detectedAt: "asc" },
    }),
    // Total active residents
    prisma.resident.count({
      where: { ...residentFilter, status: "active" },
    }),
    // Recent active alerts
    prisma.riskAlert.findMany({
      where: {
        status: { in: ["active", "acknowledged"] },
        ...(careHomeId ? { resident: { careHomeId } } : {}),
      },
      orderBy: [{ severity: "desc" }, { detectedAt: "desc" }],
      take: 20,
      include: {
        resident: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            roomNumber: true,
          },
        },
      },
    }),
    // All residents for heatmap
    prisma.resident.findMany({
      where: { ...residentFilter, status: "active" },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        roomNumber: true,
        riskLevel: true,
        careNotes: {
          orderBy: { timestamp: "desc" },
          take: 1,
          select: { content: true, timestamp: true },
        },
        riskAlerts: {
          where: { status: { in: ["active", "acknowledged"] } },
          orderBy: { severity: "desc" },
          take: 1,
          select: { riskType: true, severity: true },
        },
      },
      orderBy: { roomNumber: "asc" },
    }),
  ]);

  // Process alert trend into daily counts
  const dailyAlerts: Record<string, number> = {};
  for (let i = 29; i >= 0; i--) {
    const day = subDays(new Date(), i).toISOString().split("T")[0];
    dailyAlerts[day] = 0;
  }
  for (const alert of alertTrend) {
    const day = alert.detectedAt.toISOString().split("T")[0];
    if (dailyAlerts[day] !== undefined) {
      dailyAlerts[day]++;
    }
  }

  const riskCounts = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  for (const item of riskLevelCounts) {
    riskCounts[item.riskLevel as keyof typeof riskCounts] = item._count;
  }

  const alertSeverityCounts = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  for (const item of activeAlertsBySeverity) {
    alertSeverityCounts[item.severity as keyof typeof alertSeverityCounts] =
      item._count;
  }

  return NextResponse.json({
    totalResidents,
    riskCounts,
    alertSeverityCounts,
    totalActiveAlerts: Object.values(alertSeverityCounts).reduce(
      (a, b) => a + b,
      0
    ),
    alertTrend: Object.entries(dailyAlerts).map(([date, count]) => ({
      date,
      count,
    })),
    recentAlerts,
    residents,
  });
}
