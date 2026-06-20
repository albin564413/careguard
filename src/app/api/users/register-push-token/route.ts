import { NextRequest, NextResponse } from "next/server";
import { withMobileAuth, MobileUser } from "@/lib/mobileAuth";
import { prisma } from "@/lib/prisma";

async function handler(
  req: NextRequest,
  { user }: { params?: any; user: MobileUser }
) {
  try {
    const body = await req.json();
    const { token, platform } = body;

    if (!token || !platform) {
      return NextResponse.json(
        { error: "token and platform are required" },
        { status: 400 }
      );
    }

    if (!["ios", "android"].includes(platform)) {
      return NextResponse.json(
        { error: "platform must be 'ios' or 'android'" },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: user.userId },
      data: {
        expoPushToken: token,
        pushPlatform: platform,
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export const POST = withMobileAuth(handler);
