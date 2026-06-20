import { NextRequest, NextResponse } from "next/server";
import { withMobileAuth, MobileUser } from "@/lib/mobileAuth";
import { prisma } from "@/lib/prisma";
import { calculateNEWS2 } from "@/lib/news2";

async function handler(
  req: NextRequest,
  { user }: { params?: any; user: MobileUser }
) {
  try {
    // Only nurses can submit vitals
    if (user.role !== "nurse" && user.role !== "admin" && user.role !== "manager") {
      return NextResponse.json(
        { error: "Only nurses can submit vitals" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      residentId,
      temperature,
      heartRate,
      respiratoryRate,
      systolicBP,
      diastolicBP,
      spo2,
      onSupplementalOxygen,
      consciousnessLevel,
      notes,
    } = body;

    if (!residentId) {
      return NextResponse.json(
        { error: "residentId is required" },
        { status: 400 }
      );
    }

    // Verify resident exists and user has access
    const resident = await prisma.resident.findUnique({
      where: { id: residentId },
      select: { id: true, careHomeId: true, firstName: true, lastName: true },
    });

    if (!resident) {
      return NextResponse.json(
        { error: "Resident not found" },
        { status: 404 }
      );
    }

    if (user.careHomeId && resident.careHomeId !== user.careHomeId) {
      return NextResponse.json(
        { error: "Access denied: resident not in your care home" },
        { status: 403 }
      );
    }

    // Calculate NEWS2 if we have enough vitals
    let newsScore: number | null = null;
    let news2Result: ReturnType<typeof calculateNEWS2> | null = null;

    if (
      respiratoryRate != null &&
      spo2 != null &&
      temperature != null &&
      systolicBP != null &&
      heartRate != null &&
      consciousnessLevel
    ) {
      news2Result = calculateNEWS2({
        respiratoryRate,
        spo2,
        onSupplementalOxygen: onSupplementalOxygen || false,
        temperature,
        systolicBP,
        heartRate,
        consciousnessLevel,
      });
      newsScore = news2Result.totalScore;
    }

    // Save vitals record
    const vitalsRecord = await prisma.vitalsRecord.create({
      data: {
        residentId,
        temperature: temperature ?? null,
        bloodPressureSystolic: systolicBP ?? null,
        bloodPressureDiastolic: diastolicBP ?? null,
        heartRate: heartRate ?? null,
        oxygenSaturation: spo2 ?? null,
        respiratoryRate: respiratoryRate ?? null,
        newsScore,
        recordedBy: user.userId,
      },
    });

    // If NEWS2 >= 5, trigger immediate risk assessment
    if (newsScore !== null && newsScore >= 5) {
      // Import dynamically to avoid circular dependencies
      const { analyseResidentNow } = await import("@/services/riskEngine");
      analyseResidentNow(residentId).catch((err: Error) => {
        console.error("Background risk assessment after vitals failed:", err);
      });
    }

    return NextResponse.json(
      {
        vitalsRecord,
        news2: news2Result
          ? {
              score: news2Result.totalScore,
              breakdown: news2Result.breakdown,
              interpretation: news2Result.interpretation,
              clinicalResponse: news2Result.clinicalResponse,
            }
          : null,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export const POST = withMobileAuth(handler);
