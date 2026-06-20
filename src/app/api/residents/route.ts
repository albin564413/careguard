import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const riskLevel = searchParams.get("riskLevel");
  const careHomeId = searchParams.get("careHomeId") || session.user.careHomeId;
  const status = searchParams.get("status") || "active";

  const where: any = {};

  if (careHomeId) {
    where.careHomeId = careHomeId;
  }

  if (status) {
    where.status = status;
  }

  if (riskLevel) {
    where.riskLevel = riskLevel;
  }

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { roomNumber: { contains: search, mode: "insensitive" } },
      { nhsNumber: { contains: search, mode: "insensitive" } },
    ];
  }

  const residents = await prisma.resident.findMany({
    where,
    include: {
      careHome: { select: { name: true } },
      riskAlerts: {
        where: { status: { in: ["active", "acknowledged"] } },
        select: { riskType: true, severity: true },
      },
      _count: {
        select: {
          careNotes: true,
          incidents: true,
        },
      },
    },
    orderBy: [
      { riskLevel: "desc" },
      { lastName: "asc" },
    ],
  });

  return NextResponse.json(residents);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["admin", "manager"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 403 });
  }

  const body = await req.json();
  const resident = await prisma.resident.create({
    data: {
      careHomeId: body.careHomeId,
      firstName: body.firstName,
      lastName: body.lastName,
      dateOfBirth: new Date(body.dateOfBirth),
      roomNumber: body.roomNumber,
      admissionDate: new Date(body.admissionDate),
      nhsNumber: body.nhsNumber,
      gpName: body.gpName,
      gpPractice: body.gpPractice,
      knownConditions: body.knownConditions || [],
      allergies: body.allergies || [],
    },
  });

  return NextResponse.json(resident, { status: 201 });
}
