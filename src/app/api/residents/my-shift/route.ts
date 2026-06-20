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

    const residents = await prisma.resident.findMany({
      where: {
        careHomeId: user.careHomeId,
        status: "active",
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        photoUrl: true,
        roomNumber: true,
        dateOfBirth: true,
        riskLevel: true,
        riskAlerts: {
          where: { status: { in: ["active", "acknowledged"] } },
          select: { id: true },
        },
        careNotes: {
          orderBy: { timestamp: "desc" },
          take: 1,
          select: { timestamp: true },
        },
      },
    });

    // Sort: critical first, then high, medium, low, then by room number
    const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const sorted = residents
      .map((r) => ({
        id: r.id,
        firstName: r.firstName,
        lastName: r.lastName,
        photo: r.photoUrl,
        roomNumber: r.roomNumber,
        dateOfBirth: r.dateOfBirth.toISOString(),
        riskLevel: r.riskLevel,
        activeAlertCount: r.riskAlerts.length,
        lastNoteTimestamp: r.careNotes[0]?.timestamp?.toISOString() || null,
      }))
      .sort((a, b) => {
        const riskDiff =
          (riskOrder[a.riskLevel] ?? 3) - (riskOrder[b.riskLevel] ?? 3);
        if (riskDiff !== 0) return riskDiff;
        return a.roomNumber.localeCompare(b.roomNumber, undefined, {
          numeric: true,
        });
      });

    return NextResponse.json(sorted);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export const GET = withMobileAuth(handler);
