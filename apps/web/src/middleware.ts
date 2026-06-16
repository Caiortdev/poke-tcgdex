import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-pathname", req.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    // Tudo exceto _next, arquivos estáticos e a API do auth
    "/((?!_next/static|_next/image|favicon.ico|api/auth).*)",
  ],
};
