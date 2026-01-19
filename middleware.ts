import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const auth = req.cookies.get("auth")?.value;
  const id = req.cookies.get("id")?.value;
  const role = req.cookies.get("role")?.value;
  const hasAuth = Boolean(auth || (id && role));

  // Public route
  if (pathname === "/login") {
    return NextResponse.next();
  }

  // Protect all app routes
  if (!hasAuth) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (
    (pathname.startsWith("/assign-tasks") ||
      pathname.startsWith("/manage-team")) &&
    role !== "admin"
  ) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|login).*)",
  ],
};
