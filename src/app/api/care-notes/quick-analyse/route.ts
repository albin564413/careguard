import { NextRequest, NextResponse } from "next/server";
import { withMobileAuth, MobileUser } from "@/lib/mobileAuth";
import { prisma } from "@/lib/prisma";
import Anthropic from "@anthropic-ai/sdk";
import { createHash } from "crypto";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Simple in-memory cache (60-second TTL)
const analysisCache = new Map<string, { result: any; expiresAt: number }>();

function getCacheKey(residentId: string, noteText: string): string {
  return createHash("sha256").update(`${residentId}:${noteText}`).digest("hex");
}

async function handler(
  req: NextRequest,
  { user }: { params?: any; user: MobileUser }
) {
  try {
    const body = await req.json();
    const { residentId, noteText } = body;

    if (!residentId || !noteText) {
      return NextResponse.json(
        { error: "residentId and noteText are required" },
        { status: 400 }
      );
    }

    // Check cache
    const cacheKey = getCacheKey(residentId, noteText);
    const cached = analysisCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json(cached.result);
    }

    // Verify user has access to this resident (same care home)
    const resident = await prisma.resident.findUnique({
      where: { id: residentId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        careHomeId: true,
        knownConditions: true,
        riskLevel: true,
        dateOfBirth: true,
      },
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

    // Fetch context data
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [recentNotes, fluidIntake, activeAlerts] = await Promise.all([
      prisma.careNote.findMany({
        where: { residentId },
        orderBy: { timestamp: "desc" },
        take: 10,
        select: { content: true, timestamp: true, sentiment: true },
      }),
      prisma.fluidIntake.findMany({
        where: { residentId, timestamp: { gte: sevenDaysAgo } },
        select: { amountMl: true, timestamp: true },
      }),
      prisma.riskAlert.findMany({
        where: { residentId, status: { in: ["active", "acknowledged"] } },
        select: { riskType: true, severity: true },
      }),
    ]);

    const age = Math.floor(
      (Date.now() - new Date(resident.dateOfBirth).getTime()) /
        (365.25 * 24 * 60 * 60 * 1000)
    );

    const dailyFluid: Record<string, number> = {};
    for (const f of fluidIntake) {
      const day = f.timestamp.toISOString().split("T")[0];
      dailyFluid[day] = (dailyFluid[day] || 0) + f.amountMl;
    }
    const avgDailyFluid =
      Object.keys(dailyFluid).length > 0
        ? Math.round(
            Object.values(dailyFluid).reduce((a, b) => a + b, 0) /
              Object.keys(dailyFluid).length
          )
        : null;

    const contextSummary = `Resident: ${resident.firstName} ${resident.lastName}, age ${age}.
Known conditions: ${resident.knownConditions.join(", ") || "none"}.
Current risk level: ${resident.riskLevel}.
Active alerts: ${activeAlerts.length > 0 ? activeAlerts.map((a) => `${a.riskType} (${a.severity})`).join(", ") : "none"}.
Average daily fluid intake (7 days): ${avgDailyFluid ? `${avgDailyFluid}ml` : "no data"}.
Recent notes summary: ${recentNotes.slice(0, 5).map((n) => n.content.slice(0, 100)).join(" | ")}`;

    try {
      const response = await anthropic.messages.create({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 512,
        system: `You are a supportive colleague helping UK care home staff document care. You NEVER judge or criticise — you gently highlight things worth checking.

Analyse the care note below for this resident and return ONLY valid JSON:
{
  "sentiment": "routine" | "monitoring" | "concerning",
  "flaggedKeywords": ["keyword1"],
  "possibleRisks": [{"type": "dehydration|infection|fall|medication|pressure_sore|deterioration|uti", "confidence": 0.0-1.0, "reason": "brief reason"}],
  "recommendation": "short suggestion or null",
  "supportiveMessage": "brief friendly note acknowledging good documentation"
}

Context: ${contextSummary}

Guidelines:
- "routine" = nothing noteworthy, "monitoring" = worth keeping an eye on, "concerning" = needs attention soon
- Be warm and colleague-like: "this might be worth checking with the nurse" not "you failed to notice"
- The supportiveMessage should acknowledge good documentation when present
- Keep possibleRisks to genuine concerns only
- If the note is routine and well-written, say so positively`,
        messages: [
          {
            role: "user",
            content: `New care note:\n\n"${noteText}"`,
          },
        ],
      });

      const text =
        response.content[0].type === "text" ? response.content[0].text : "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);

      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const result = {
          sentiment: parsed.sentiment || "routine",
          flaggedKeywords: parsed.flaggedKeywords || [],
          possibleRisks: parsed.possibleRisks || [],
          recommendation: parsed.recommendation || null,
          supportiveMessage:
            parsed.supportiveMessage || "Thank you for documenting this.",
        };

        // Cache for 60 seconds
        analysisCache.set(cacheKey, {
          result,
          expiresAt: Date.now() + 60_000,
        });

        return NextResponse.json(result);
      }
    } catch (error) {
      console.error("Claude API error in quick-analyse:", error);
    }

    // Fallback if API fails
    const fallback = {
      sentiment: "routine" as const,
      flaggedKeywords: [] as string[],
      possibleRisks: [] as any[],
      recommendation: null,
      supportiveMessage:
        "Thank you for documenting this. AI analysis is temporarily unavailable.",
    };

    return NextResponse.json(fallback);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export const POST = withMobileAuth(handler);
