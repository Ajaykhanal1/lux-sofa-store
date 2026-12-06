import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isSuperAdminPath =
    pathname.startsWith("/superadmin") && pathname !== "/superadmin" && pathname !== "/superadmin/forgot-password";

  if (!isSuperAdminPath) {
    return NextResponse.next();
  }

  const token = request.cookies.get("admin_token")?.value;

  if (!token) {
    const url = request.nextUrl.clone();
    url.pathname = "/superadmin";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/superadmin/:path*"],
};
