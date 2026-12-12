import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user, supabase } = await updateSession(request);
  const path = request.nextUrl.pathname;
  const isPortalPath = path === "/portal" || path.startsWith("/portal/");
  const isAdminPath = path === "/admin" || path.startsWith("/admin/");
  const isAuthPage = path === "/login" || path === "/signup";

  function redirectTo(destination: "/admin" | "/portal" | "/login") {
    const url = request.nextUrl.clone();
    url.pathname = destination;
    if (destination === "/login") {
      url.searchParams.set("redirectTo", path);
    } else {
      url.search = "";
    }
    const response = NextResponse.redirect(url);
    for (const cookie of supabaseResponse.cookies.getAll()) response.cookies.set(cookie);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  if (!user) {
    return isPortalPath || isAdminPath ? redirectTo("/login") : supabaseResponse;
  }
  if (!isPortalPath && !isAdminPath && !isAuthPage) return supabaseResponse;

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  const isStaff = profile?.role === "admin" || profile?.role === "advisor";

  if (isAuthPage) return redirectTo(isStaff ? "/admin" : "/portal");
  if (isPortalPath && isStaff) return redirectTo("/admin");
  if (isAdminPath && !isStaff) return redirectTo("/portal");
  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4)$).*)",
  ],
};
