import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const authPages = ["/login", "/signup"];

export function proxy(request: NextRequest) {
  const token = request.cookies.get("spendwise_token")?.value;
  const { pathname } = request.nextUrl;
  const isAuthPage = authPages.some((path) => pathname.startsWith(path));

  if (!token && !isAuthPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (token && (isAuthPage || pathname === "/")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)"]
};
