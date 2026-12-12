import { draftMode } from "next/headers";
import { NextResponse } from "next/server";
import { adminResponse, getAgencySession } from "@/lib/admin/access";
import { pagePaths } from "@/lib/site-editor/model";

const publicPaths = new Set(["/", ...Object.values(pagePaths)]);
function canPreview(path: string) {
  return publicPaths.has(path) || /^\/(?:universities|services\/tourism\/destinations)\/[a-z0-9-]+$/.test(path);
}

export async function GET(request: Request) {
  const { user, isAdmin } = await getAgencySession();
  if (!isAdmin) return adminResponse({ message: "Accès réservé aux administrateurs." }, user ? 403 : 401);
  const url = new URL(request.url);
  const path = url.searchParams.get("page") ?? "/";
  if (!canPreview(path)) return adminResponse({ message: "Page indisponible pour l’aperçu." }, 400);
  (await draftMode()).enable();
  return NextResponse.redirect(new URL(path, url), { status: 303, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return adminResponse({ message: "Origine invalide." }, 403);
  (await draftMode()).disable();
  return NextResponse.redirect(new URL("/", url), { status: 303, headers: { "Cache-Control": "private, no-store" } });
}
