import { NextResponse } from "next/server";
import { authorized } from "./lib/database";

export function proxy(request: Request) {
  if (authorized(request)) return NextResponse.next();
  return new Response("Acces restricționat", {status: 401, headers: {"WWW-Authenticate": 'Basic realm="ROFA"'}});
}

export const config = { matcher: ["/administrare/:path*", "/api/atelier/:path*"] };
