import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  // Get the most recent alert to approximate last scan time
  const latestAlert = await prisma.riskAlert.findFirst({
    orderBy: { createdAt: "desc" },
  });

  const alertCounts = await prisma.riskAlert.groupBy({
    by: ["status"],
    _count: true,
  });

  const recentAlerts = await prisma.riskAlert.findMany({
    where: {
      createdAt: { gte: new Date(Date.now() - 4 * 60 * 60 * 1000) },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      resident: {
        select: { firstName: true, lastName: true },
      },
    },
  });

  return NextResponse.json({
    lastScanAt: latestAlert?.createdAt || null,
    alertCounts: alertCounts.reduce(
      (acc, item) => ({ ...acc, [item.status]: item._count }),
      {}
    ),
    recentAlerts,
  });
}
