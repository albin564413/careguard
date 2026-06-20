import { NextRequest, NextResponse } from "next/server";
import { resolveAuth } from "@/lib/mobileAuth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const user = await resolveAuth(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const careHomeId = searchParams.get("careHomeId") || user.careHomeId;
  const limit = parseInt(searchParams.get("limit") || "50");

  const where: any = {};

  if (status) {
    where.status = status;
  }

  if (careHomeId) {
    where.resident = { careHomeId };
  }

  const alerts = await prisma.riskAlert.findMany({
    where,
    orderBy: [{ severity: "desc" }, { detectedAt: "desc" }],
    take: limit,
    include: {
      resident: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          roomNumber: true,
          careHomeId: true,
          careHome: { select: { name: true } },
        },
      },
      acknowledger: { select: { name: true } },
    },
  });

  return NextResponse.json(alerts);
}

export async function PATCH(req: NextRequest) {
  const user = await resolveAuth(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const body = await req.json();

  if (!body.id || !body.action) {
    return NextResponse.json(
      { error: "Missing id or action" },
      { status: 400 }
    );
  }

  let updateData: any = {};

  switch (body.action) {
    case "acknowledge":
      updateData = {
        status: "acknowledged",
        acknowledgedBy: user.id,
      };
      break;
    case "resolve":
      updateData = {
        status: "resolved",
        resolvedAt: new Date(),
        notes: body.notes || null,
      };
      break;
    case "escalate":
      updateData = {
        status: "escalated",
        notes: body.notes || null,
      };
      break;
    default:
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const alert = await prisma.riskAlert.update({
    where: { id: body.id },
    data: updateData,
    include: {
      resident: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  // If resolved, recalculate resident risk level
  if (body.action === "resolve") {
    const activeAlerts = await prisma.riskAlert.findMany({
      where: {
        residentId: alert.residentId,
        status: { in: ["active", "acknowledged"] },
      },
    });

    let newRiskLevel: "low" | "medium" | "high" | "critical" = "low";
    if (activeAlerts.some((a) => a.severity === "critical"))
      newRiskLevel = "critical";
    else if (activeAlerts.some((a) => a.severity === "high"))
      newRiskLevel = "high";
    else if (activeAlerts.some((a) => a.severity === "medium"))
      newRiskLevel = "medium";

    await prisma.resident.update({
      where: { id: alert.residentId },
      data: { riskLevel: newRiskLevel },
    });
  }

  return NextResponse.json(alert);
}
