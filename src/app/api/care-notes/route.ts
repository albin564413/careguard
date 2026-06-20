import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveAuth } from "@/lib/mobileAuth";
import {
  analyseCareNote,
  extractKeywords,
  quickSentiment,
} from "@/services/claudeAnalysis";
import { runRiskEngineForResident } from "@/services/riskEngine";

export async function GET(req: NextRequest) {
  const user = await resolveAuth(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const residentId = searchParams.get("residentId");
  const limit = parseInt(searchParams.get("limit") || "50");

  const where: any = {};
  if (residentId) {
    where.residentId = residentId;
  }

  const notes = await prisma.careNote.findMany({
    where,
    orderBy: { timestamp: "desc" },
    take: limit,
    include: {
      resident: {
        select: { firstName: true, lastName: true, roomNumber: true },
      },
      author: { select: { name: true, role: true } },
    },
  });

  return NextResponse.json(notes);
}

export async function POST(req: NextRequest) {
  const user = await resolveAuth(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const body = await req.json();

  if (!body.residentId || !body.content || !body.noteType) {
    return NextResponse.json(
      { error: "Missing required fields: residentId, content, noteType" },
      { status: 400 }
    );
  }

  // Quick local analysis first
  const keywords = extractKeywords(body.content);
  const sentiment = quickSentiment(body.content);

  // Create the note immediately (use authenticated user's ID)
  const note = await prisma.careNote.create({
    data: {
      residentId: body.residentId,
      authorId: user.id,
      noteType: body.noteType,
      content: body.content,
      sentiment,
      flaggedKeywords: keywords,
    },
    include: {
      resident: {
        select: {
          firstName: true,
          lastName: true,
          riskLevel: true,
          knownConditions: true,
          dateOfBirth: true,
        },
      },
    },
  });

  // Run AI analysis in background (don't block response)
  const resident = note.resident;
  const age = Math.floor(
    (Date.now() - new Date(resident.dateOfBirth).getTime()) /
      (365.25 * 24 * 60 * 60 * 1000)
  );

  analyseCareNote(body.content, {
    name: `${resident.firstName} ${resident.lastName}`,
    age,
    knownConditions: resident.knownConditions,
    riskLevel: resident.riskLevel,
  })
    .then(async (analysis) => {
      await prisma.careNote.update({
        where: { id: note.id },
        data: {
          sentiment: analysis.sentiment,
          flaggedKeywords: analysis.flaggedKeywords,
          aiAnalysis: analysis as any,
        },
      });

      // If critical keywords detected, run immediate risk assessment
      if (analysis.requiresImmediateReview) {
        await runRiskEngineForResident(body.residentId);
      }
    })
    .catch((err) => {
      console.error("Background care note analysis failed:", err);
    });

  return NextResponse.json(
    {
      note: {
        ...note,
        sentiment,
        flaggedKeywords: keywords,
      },
      immediateFlags: {
        sentiment,
        keywords,
        flagged: keywords.length > 0,
        message:
          keywords.length > 0
            ? `This note has been flagged for review: ${keywords.join(", ")}`
            : null,
      },
    },
    { status: 201 }
  );
}
