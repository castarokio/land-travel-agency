import { studyOfferDefaults } from "@/data/studyOfferDefaults";
import { decodeWebsite } from "@/lib/site-editor/model";
import { z } from "zod";
import { publicOfferClient } from "@/lib/offers/public";
import { existingOfferId, offerAvailability, offerRecord } from "@/lib/offers/model";

const serviceForType = { local: "tourism_local", international: "tourism_international", omra: "omra" } as const;
const inquiry = z.object({
  id: existingOfferId,
  kind: z.enum(["travel", "study"]).default("travel"),
  name: z.string().trim().min(3).max(255),
  email: z.email().max(255),
  phone: z.string().trim().min(8).max(100),
  date: z.string().trim().min(1).max(30),
  group: z.string().trim().min(1).max(25),
  notes: z.string().trim().max(4000).optional(),
});

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return Response.json({ message: "Format de demande invalide." }, { status: 415 });
  }
  const body = await request.text();
  if (body.length > 15_000) return Response.json({ message: "Le message est trop long." }, { status: 413 });
  let input;
  try {
    input = inquiry.safeParse(JSON.parse(body));
  } catch {
    return Response.json({ message: "Demande invalide." }, { status: 400 });
  }
  if (!input.success) return Response.json({ message: "Vérifiez les informations du formulaire." }, { status: 400 });

  const { id, kind, name, email, phone, date, group, notes } = input.data;
  const supabase = publicOfferClient();
  if (!supabase) return Response.json({ message: "Le service de devis est indisponible." }, { status: 503 });
  let offerLink: { offer_id?: string; study_offer_id?: string };
  let service: string;
  let title: string;
  if (kind === "study") {
    if (!Object.hasOwn(studyOfferDefaults, id)) return Response.json({ message: "Offre d’études introuvable." }, { status: 404 });
    const { data, error } = await supabase.from("website_content").select("content").eq("id", "published").maybeSingle();
    if (error || !data) return Response.json({ message: "Le service de candidature est indisponible." }, { status: 503 });
    const published = decodeWebsite(data.content).studyOffers[id];
    if (published?.accepting === false) return Response.json({ message: "Les candidatures sont fermées pour cette offre." }, { status: 409 });
    title = published?.serviceTitle || studyOfferDefaults[id].serviceTitle || "Études · " + id;
    service = "study";
    offerLink = { study_offer_id: id };
  } else {
    const { data, error } = await supabase.from("travel_packages").select("*").eq("id", id).eq("status", "published").maybeSingle();
    if (error) return Response.json({ message: "Le service de devis est indisponible." }, { status: 503 });
    if (!data) return Response.json({ message: "Cette offre n’est plus disponible. Actualisez la page." }, { status: 404 });
    const offer = offerRecord.safeParse(data);
    if (!offer.success || offerAvailability(offer.data) !== "open") {
      return Response.json({ message: "Les demandes sont fermées pour cette offre." }, { status: 409 });
    }
    title = offer.data.title;
    service = serviceForType[offer.data.type];
    offerLink = { offer_id: id };
  }

  const { error: insertError } = await supabase.from("inquiries").insert({
    ...offerLink, name, email, phone, service_type: service,
    destination_or_package: (kind === "study" ? `${title} (rentrée : ${date})` : `${title} (${date}, ${group} participants)`).slice(0, 255),
    message: notes || null, preferred_contact: "whatsapp",
  });
  if (insertError) return Response.json({ message: "La demande n’a pas été enregistrée. Réessayez dans un instant." }, { status: 503 });
  return Response.json({ received: true }, { status: 201 });
}
