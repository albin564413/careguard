import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// Routes that require authentication
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/residents",
  "/alerts",
  "/compliance",
  "/analytics",
  "/care-notes",
];

// API routes that require authentication
const PROTECTED_API_PREFIXES = [
  "/api/residents",
  "/api/alerts",
  "/api/care-notes",
  "/api/vitals",
  "/api/analytics",
  "/api/compliance",
  "/api/dashboard",
  "/api/risk-alerts",
  "/api/risk-engine",
  "/api/users",
];

// Origins allowed for CORS on API routes
const ALLOWED_ORIGINS = [
  "http://localhost:8081",
  "http://localhost:19006",
  "http://localhost:3000",
];

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  if (origin.startsWith("exp://")) return true;
  if (origin === "https://careguard.app") return true;
  return false;
}

function setCorsHeaders(response: NextResponse, origin: string | null) {
  const allowedOrigin = origin && isAllowedOrigin(origin) ? origin : "";
  if (allowedOrigin) {
    response.headers.set("Access-Control-Allow-Origin", allowedOrigin);
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    response.headers.set("Access-Control-Max-Age", "86400");
  }
  return response;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const origin = req.headers.get("origin");

  // --- CORS handling for all API routes ---
  if (pathname.startsWith("/api/")) {
    if (req.method === "OPTIONS") {
      const response = new NextResponse(null, { status: 204 });
      return setCorsHeaders(response, origin);
    }

    // Auth check for protected API routes
    const isProtectedApi = PROTECTED_API_PREFIXES.some((p) => pathname.startsWith(p));
    if (isProtectedApi) {
      const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
      if (!token) {
        const response = NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        return setCorsHeaders(response, origin);
      }
    }

    const response = NextResponse.next();
    return setCorsHeaders(response, origin);
  }

  // --- Auth check for protected page routes ---
  const isProtectedPage = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (isProtectedPage) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // All other routes (/, /pricing, /about, /login, etc.) pass through
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all routes EXCEPT:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public files with extensions
     */
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\..*).*)",
  ],
};
