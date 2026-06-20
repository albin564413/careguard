import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { fullName, jobTitle, careHomeName, numberOfBeds, email, phone, bestTime, notes } = body;

    if (!fullName || !jobTitle || !careHomeName || !numberOfBeds || !email || !phone || !bestTime) {
      return NextResponse.json(
        { error: "All required fields must be provided." },
        { status: 400 }
      );
    }

    const demoRequest = await prisma.demoRequest.create({
      data: {
        fullName,
        jobTitle,
        careHomeName,
        numberOfBeds: parseInt(numberOfBeds, 10),
        email,
        phone,
        bestTime,
        notes: notes || null,
      },
    });

    return NextResponse.json({ id: demoRequest.id }, { status: 201 });
  } catch (error) {
    console.error("Failed to create demo request:", error);
    return NextResponse.json(
      { error: "Failed to submit demo request. Please try again." },
      { status: 500 }
    );
  }
}
