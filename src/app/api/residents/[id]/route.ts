import { NextRequest, NextResponse } from "next/server";
import { resolveAuth } from "@/lib/mobileAuth";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await resolveAuth(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const { id } = await params;

  const resident = await prisma.resident.findUnique({
    where: { id },
    include: {
      careHome: true,
      careNotes: {
        orderBy: { timestamp: "desc" },
        take: 20,
        include: { author: { select: { name: true, role: true } } },
      },
      medications: {
        orderBy: { administeredAt: "desc" },
        take: 50,
      },
      fluidIntakes: {
        orderBy: { timestamp: "desc" },
        take: 100,
      },
      mobilityLogs: {
        orderBy: { timestamp: "desc" },
        take: 30,
      },
      vitalsRecords: {
        orderBy: { timestamp: "desc" },
        take: 30,
      },
      riskAlerts: {
        orderBy: { detectedAt: "desc" },
        take: 50,
        include: {
          acknowledger: { select: { name: true } },
        },
      },
      incidents: {
        orderBy: { timestamp: "desc" },
        take: 20,
        include: { reporter: { select: { name: true } } },
      },
    },
  });

  if (!resident) {
    return NextResponse.json({ error: "Resident not found" }, { status: 404 });
  }

  return NextResponse.json(resident);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await resolveAuth(req);
  if (!user || !["admin", "manager", "nurse"].includes(user.role)) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();

  const resident = await prisma.resident.update({
    where: { id },
    data: body,
  });

  return NextResponse.json(resident);
}
