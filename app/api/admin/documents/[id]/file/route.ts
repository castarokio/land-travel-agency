import { adminResponse, getAgencySession } from "@/lib/admin/access";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { isStaff, supabase, user } = await getAgencySession();
  if (!user || !isStaff) return adminResponse({ message: "Accès réservé à l’agence." }, user ? 403 : 401);

  const { id } = await params;
  const { data: document } = await supabase.from("documents").select("file_url").eq("id", id).maybeSingle();
  if (!document?.file_url) return adminResponse({ message: "Document introuvable." }, 404);

  const { data, error } = await supabase.storage.from("dossiers").createSignedUrl(document.file_url, 60);
  if (error) return adminResponse({ message: "Fichier indisponible." }, 404);

  return new Response(null, {
    status: 302,
    headers: { Location: data.signedUrl, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
}
