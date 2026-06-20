import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev-jwt-secret-change-in-production";

export interface MobileUser {
  userId: string;
  role: "admin" | "manager" | "carer" | "nurse";
  careHomeId: string | null;
}

/**
 * Unified user identity from either NextAuth session or mobile JWT.
 * Provides a consistent shape for route handlers regardless of auth method.
 */
export interface AuthUser {
  id: string;
  role: "admin" | "manager" | "carer" | "nurse";
  careHomeId: string | null;
  source: "session" | "jwt";
}

export function signMobileToken(payload: MobileUser): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "12h" });
}

export function verifyMobileToken(req: NextRequest): MobileUser {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Missing or invalid Authorization header");
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as MobileUser & { iat: number; exp: number };
    return {
      userId: decoded.userId,
      role: decoded.role,
      careHomeId: decoded.careHomeId,
    };
  } catch {
    throw new Error("Invalid or expired token");
  }
}

/**
 * Resolves the authenticated user from either NextAuth session cookies or
 * a mobile JWT Bearer token. Returns null if neither is valid.
 *
 * Priority: NextAuth session first, then JWT fallback.
 */
export async function resolveAuth(req: NextRequest): Promise<AuthUser | null> {
  // 1. Try NextAuth session (web app cookies)
  const session = await getServerSession(authOptions);
  if (session?.user) {
    return {
      id: session.user.id,
      role: session.user.role,
      careHomeId: session.user.careHomeId ?? null,
      source: "session",
    };
  }

  // 2. Fall back to mobile JWT Bearer token
  try {
    const mobile = verifyMobileToken(req);
    return {
      id: mobile.userId,
      role: mobile.role,
      careHomeId: mobile.careHomeId,
      source: "jwt",
    };
  } catch {
    return null;
  }
}

// ── Mobile-only auth wrapper (for mobile-exclusive endpoints) ──

type MobileRouteHandler = (
  req: NextRequest,
  context: { params?: any; user: MobileUser }
) => Promise<NextResponse>;

export function withMobileAuth(handler: MobileRouteHandler) {
  return async (req: NextRequest, context?: { params?: any }) => {
    try {
      const user = verifyMobileToken(req);
      return await handler(req, { ...context, user });
    } catch {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
  };
}

// ── Dual auth wrapper (for endpoints shared between web and mobile) ──

type DualAuthRouteHandler = (
  req: NextRequest,
  context: { params?: any; user: AuthUser }
) => Promise<NextResponse>;

/**
 * Higher-order function that wraps a route handler with dual auth support.
 * Tries NextAuth session first (web app), then falls back to JWT (mobile app).
 * Returns 401 if neither auth method succeeds.
 */
export function withDualAuth(handler: DualAuthRouteHandler) {
  return async (req: NextRequest, context?: { params?: any }) => {
    const user = await resolveAuth(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    return handler(req, { ...context, user });
  };
}
