import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const password = process.env.DASHBOARD_PASSWORD;
  if (!password) {
    if (process.env.NODE_ENV === "production") return new NextResponse("DASHBOARD_PASSWORD sozlanmagan", { status: 503 });
    return NextResponse.next();
  }
  const authorization = request.headers.get("authorization");
  if (authorization?.startsWith("Basic ")) {
    try {
      const decoded = atob(authorization.slice(6));
      const supplied = decoded.slice(decoded.indexOf(":") + 1);
      let difference = supplied.length ^ password.length;
      for (let index = 0; index < Math.max(supplied.length, password.length); index += 1) {
        difference |= (supplied.charCodeAt(index) || 0) ^ (password.charCodeAt(index) || 0);
      }
      if (difference === 0) return NextResponse.next();
    } catch { /* Invalid Basic auth payload. */ }
  }
  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Sell AI test workspace", charset="UTF-8"' } });
}

export const config = {
  matcher: ["/((?!api/health|api/webhooks/telegram|api/webhooks/instagram|_next/static|_next/image|favicon.ico).*)"],
};
