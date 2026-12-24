import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// A convenience, not a lock: /deardiary checks the session itself.
export default clerkMiddleware(async (auth, request) => {
  if (request.nextUrl.pathname !== "/") return;
  const { userId } = await auth();
  if (userId) return NextResponse.redirect(new URL("/deardiary", request.url));
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for Clerk's auto-proxy path
    "/__clerk/:path*",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
