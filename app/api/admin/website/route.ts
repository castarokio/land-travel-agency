import { studyOfferDefaults } from "@/data/studyOfferDefaults";
import { destinations } from "@/data/destinations";
import { z } from "zod";
import { adminResponse, getAgencySession } from "@/lib/admin/access";
import { decodeWebsite, websiteContentSchema } from "@/lib/site-editor/model";

const payload = z.object({ content: websiteContentSchema, revision: z.uuid(), publish: z.boolean() });

export async function GET() {
  const { user, isAdmin, supabase } = await getAgencySession();
  if (!user || !isAdmin) return adminResponse({ message: "Accès réservé aux administrateurs." }, user ? 403 : 401);

  const { data, error } = await supabase.from("website_content").select("id,content,revision,updated_at");
  const draft = data?.find((row) => row.id === "draft");
  const published = data?.find((row) => row.id === "published");
  if (error || !draft || !published) return adminResponse({ message: "Appliquez la migration de l’éditeur du site à cette instance." }, 503);
  return adminResponse({ content: decodeWebsite(draft.content), revision: draft.revision,
    published: decodeWebsite(published.content), publishedAt: published.updated_at,
    destinations: destinations.map(({ id, name }) => ({ id, name })), studyDefaults: studyOfferDefaults });
}

export async function PUT(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return adminResponse({ message: "Format de contenu invalide." }, 415);
  }
  const { user, isAdmin, supabase } = await getAgencySession();
  if (!user || !isAdmin) return adminResponse({ message: "Accès réservé aux administrateurs." }, user ? 403 : 401);
  const raw = await request.text();
  if (raw.length > 220_000) return adminResponse({ message: "Le contenu est trop volumineux." }, 413);
  let input: unknown;
  try { input = JSON.parse(raw); }
  catch { return adminResponse({ message: "Contenu illisible." }, 400); }

  const parsed = payload.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return adminResponse({ message: `${issue.path.map(String).slice(1).join(" › ")} — ${issue.message}` }, 400);
  }
  const { content, revision, publish } = parsed.data;
  const { data, error } = await supabase.rpc("save_website_content", {
    expected_revision: revision, next_content: content, publish_changes: publish,
  });
  if (error) return adminResponse({ message: "Le site n’a pas pu être enregistré." }, 503);
  if (!data?.[0]) return adminResponse({ message: "Un autre administrateur a enregistré le site. Copiez vos changements avant de recharger." }, 409);
  return adminResponse({ revision: data[0].revision, updatedAt: data[0].updated_at });
}
