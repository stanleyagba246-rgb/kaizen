import { type NextRequest, NextResponse } from "next/server";

// Deprecated in Next.js 16 — auth is handled in src/proxy.ts
export function middleware(request: NextRequest) {
  return NextResponse.next({ request });
}

export const config = {
  matcher: [],
};
