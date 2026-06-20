import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { runRiskEngineForAllResidents } from "@/services/riskEngine";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["admin", "manager", "nurse"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const careHomeId = body.careHomeId || session.user.careHomeId;

  try {
    const results = await runRiskEngineForAllResidents(careHomeId || undefined);
    return NextResponse.json(results);
  } catch (error) {
    console.error("Risk engine error:", error);
    return NextResponse.json(
      { error: "Risk engine failed" },
      { status: 500 }
    );
  }
}
