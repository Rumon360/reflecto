import { NextResponse, type NextRequest } from "next/server";

// Same check as better-auth's getSessionCookie(), without its Edge-incompatible imports.
const SESSION_COOKIE = "reflecto.session_token";
const hasSessionCookie = (req: NextRequest) =>
  req.cookies.has(`__Secure-${SESSION_COOKIE}`) ||
  req.cookies.has(SESSION_COOKIE);

const publicRoutes = ["/", "/about", "/contact", "/review"];
const authRoutes = [
  "/login",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
];
const publicApiPrefixes = [
  "/api/auth",
  "/api/review",
  "/api/uploadthing",
];
const apiProjectReviewsPrefix = /^\/api\/projects\/[^/]+\/reviews/;

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    publicApiPrefixes.some((p) => pathname.startsWith(p)) ||
    apiProjectReviewsPrefix.test(pathname) ||
    publicRoutes.includes(pathname) ||
    authRoutes.includes(pathname)
  ) {
    return NextResponse.next();
  }

  if (!hasSessionCookie(req)) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
