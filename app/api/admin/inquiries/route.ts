import { z } from "zod";
import { adminResponse, getAgencySession } from "@/lib/admin/access";

const fields = z.object({
  status: z.enum(["new", "contacted", "archived"]).optional(),
  priority: z.enum(["normal", "urgent"]).optional(),
  decision: z.enum(["pending", "accepted", "declined"]).optional(),
  staff_note: z.string().trim().max(5000).optional(),
}).refine((value) => Object.keys(value).length > 0);
const mutation = z.object({ id: z.string().regex(/^[a-z0-9-]{1,100}$/i), revision: z.uuid(), fields });

export async function PUT(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return adminResponse({ message: "Format de demande invalide." }, 415);
  }
  const { isStaff, supabase, user } = await getAgencySession();
  if (!isStaff || !user) return adminResponse({ message: "Accès réservé à l’agence." }, user ? 403 : 401);
  const raw = await request.text();
  if (raw.length > 16_000) return adminResponse({ message: "La note est trop longue." }, 413);
  let input: unknown;
  try { input = JSON.parse(raw); } catch { return adminResponse({ message: "Demande invalide." }, 400); }
  const result = mutation.safeParse(input);
  if (!result.success) return adminResponse({ message: "Vérifiez les informations de la demande." }, 400);

  const { fields, id, revision } = result.data;
  const { data, error } = await supabase.from("inquiries").update({ ...fields, revision: crypto.randomUUID() })
    .eq("id", id).eq("revision", revision).select("*").maybeSingle();
  if (error) return adminResponse({ message: "La modification n’a pas pu être enregistrée." }, 503);
  if (!data) return adminResponse({ message: "Cette demande a déjà été modifiée. Actualisez pour voir la dernière version." }, 409);
  return adminResponse({ inquiry: data });
}
