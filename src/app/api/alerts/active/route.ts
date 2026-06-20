import { NextRequest, NextResponse } from "next/server";
import { withMobileAuth, MobileUser } from "@/lib/mobileAuth";
import { prisma } from "@/lib/prisma";

async function handler(
  req: NextRequest,
  { user }: { params?: any; user: MobileUser }
) {
  try {
    if (!user.careHomeId) {
      return NextResponse.json(
        { error: "User is not assigned to a care home" },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);
    const severityFilter = searchParams.get("severity");

    const where: any = {
      status: { in: ["active", "acknowledged"] },
      resident: { careHomeId: user.careHomeId },
    };

    if (severityFilter && ["critical", "high", "medium", "low"].includes(severityFilter)) {
      where.severity = severityFilter;
    }

    const alerts = await prisma.riskAlert.findMany({
      where,
      orderBy: [
        { severity: "desc" },
        { detectedAt: "desc" },
      ],
      include: {
        resident: {
          select: {
            firstName: true,
            lastName: true,
            roomNumber: true,
          },
        },
      },
    });

    const result = alerts.map((a) => ({
      id: a.id,
      residentId: a.residentId,
      residentName: `${a.resident.firstName} ${a.resident.lastName}`,
      residentRoom: a.resident.roomNumber,
      riskType: a.riskType,
      severity: a.severity,
      evidence: a.evidence,
      recommendation: a.recommendation,
      detectedAt: a.detectedAt.toISOString(),
      status: a.status,
    }));

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export const GET = withMobileAuth(handler);
