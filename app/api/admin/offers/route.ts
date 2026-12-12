import { z } from "zod";
import { adminResponse as response, getAgencySession } from "@/lib/admin/access";
import { existingOfferId, offerFields, offerId, validBookingWindow } from "@/lib/offers/model";

const createOffer = z.object({ id: offerId, fields: offerFields });
const updateOffer = createOffer.extend({ id: existingOfferId, revision: z.uuid() });
export async function GET() {
  const { supabase, isStaff, user } = await getAgencySession();
  if (!user) return response({ message: "Reconnectez-vous pour ouvrir le catalogue." }, 401);
  if (!isStaff) return response({ message: "Accès réservé à l’agence." }, 403);
  const { data, error } = await supabase.from("travel_packages").select("*").order("display_order").order("id");
  if (error) return response({ message: "Catalogue indisponible. Vérifiez que la base est à jour." }, 503);
  return response({ offers: data });
}

async function writeOffer(request: Request, update: boolean) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return response({ message: "Format de l’offre invalide." }, 415);
  }
  const { supabase, isAdmin, user } = await getAgencySession();
  if (!user) return response({ message: "Reconnectez-vous pour enregistrer." }, 401);
  if (!isAdmin) return response({ message: "Modification réservée aux administrateurs." }, 403);
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 55_000) return response({ message: "L’offre dépasse la taille autorisée." }, 413);
    body = JSON.parse(raw);
  } catch {
    return response({ message: "Données d’offre invalides." }, 400);
  }

  const result = update ? updateOffer.safeParse(body) : createOffer.safeParse(body);
  if (!result.success) {
    const issue = result.error.issues[0];
    return response({ message: `${String(issue.path.at(-1) ?? "Offre")} — ${issue.message}` }, 400);
  }
  const { fields, id } = result.data;
  if (!validBookingWindow(fields)) return response({ message: "La date de fermeture doit suivre la date d’ouverture." }, 400);
  const table = supabase.from("travel_packages");

  if ("revision" in result.data) {
    const { data, error } = await table.update({ ...fields, revision: crypto.randomUUID() })
      .eq("id", id).eq("revision", result.data.revision).select("*").maybeSingle();
    if (error) return response({ message: "La base a refusé la modification." }, 503);
    if (!data) return response({ message: "Cette offre a changé dans une autre session. Copiez vos modifications avant d’actualiser." }, 409);
    return response({ offer: data });
  }

  const { data, error } = await table.insert({ ...fields, id }).select("*").single();
  if (error) return error.code === "23505"
    ? response({ message: "Cet identifiant d’offre est déjà utilisé." }, 409)
    : response({ message: "La base a refusé la création." }, 503);
  return response({ offer: data }, 201);
}

export async function POST(request: Request) {
  return writeOffer(request, false);
}

export async function PUT(request: Request) {
  return writeOffer(request, true);
}
