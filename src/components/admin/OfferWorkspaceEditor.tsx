"use client";

import { ExternalLink, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { defaultEditorial, offerFields, offerRecord, offerStatusLabels, offerStatuses, offerTypeLabels, offerTypes, validBookingWindow, type Offer, type OfferFields } from "@/lib/offers/model";
import { EntryList, Field, ImageField } from "./SiteFields";
import styles from "./workspace.module.css";

const editorTabs = ["Général", "Contenu", "Documents", "FAQ", "Médias"] as const;
const empty: OfferFields = {
  title: "", type: "local", status: "draft", description: null, duration: null, base_price: null, price_label: null,
  image_url: null, category: null, highlights: null, inclusions: null, hotel_makkah: null, hotel_madinah: null,
  display_order: 100, bookable: true, featured: false, opens_on: null, closes_on: null, editorial: defaultEditorial,
};
function slug(title: string) {
  return title.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100).replace(/-$/, "");
}
function lines(text: string) { return text.split("\n").map((line) => line.trim()).filter(Boolean); }

export async function saveOffer(id: string, fields: OfferFields, revision?: string) {
  const response = await fetch("/api/admin/offers", { method: revision ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, fields, revision }) });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || "Enregistrement impossible.");
  return offerRecord.parse(body.offer);
}

export function OfferWorkspaceEditor({ original, copy, onSaved, uploadPhoto }: {
  original?: Offer; copy?: Offer; onSaved: (offer: Offer) => void; uploadPhoto: (file: File) => Promise<string | null>;
}) {
  const [tab, setTab] = useState<typeof editorTabs[number]>("Général");
  const [fields, setFields] = useState<OfferFields>(() => original ?? (copy
    ? { ...copy, title: copy.title + " — copie", status: "draft", featured: false, opens_on: null, closes_on: null }
    : empty));
  const [id, setId] = useState(original?.id ?? "");
  const [price, setPrice] = useState((original ?? copy)?.base_price?.toString() ?? "");
  const [itinerary, setItinerary] = useState((original ?? copy)?.highlights?.join("\n") ?? "");
  const [inclusions, setInclusions] = useState((original ?? copy)?.inclusions?.join("\n") ?? "");
  const [busy, setBusy] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const editorial = fields.editorial ?? defaultEditorial;
  const imageProps = { uploadPhoto, onPending: (pending: boolean) => setUploads((current) => current + (pending ? 1 : -1)) };
  const documentList = editorial.document_list.join("\n");
  const gallery = editorial.gallery.join("\n");
  const [documentsText, setDocumentsText] = useState(documentList);
  const [galleryText, setGalleryText] = useState(gallery);

  function set<Key extends keyof OfferFields>(key: Key, value: OfferFields[Key]) {
    setFields((current) => ({ ...current, [key]: value }));
    setMessage("");
  }
  function setEditorial<Key extends keyof typeof editorial>(key: Key, value: (typeof editorial)[Key]) {
    setFields((current) => ({ ...current, editorial: { ...(current.editorial ?? defaultEditorial), [key]: value } }));
    setMessage("");
  }

  async function submit(event: FormEvent, status?: OfferFields["status"]) {
    event.preventDefault();
    if (busy || uploads) return;
    setError("");
    const candidate = {
      ...fields, status: status ?? fields.status, base_price: price.trim() ? Number(price) : null,
      highlights: lines(itinerary), inclusions: lines(inclusions),
      editorial: { ...editorial, document_list: lines(documentsText), gallery: lines(galleryText) },
    };
    const result = offerFields.safeParse(candidate);
    if (!result.success) {
      const issue = result.error.issues[0];
      setError(issue.path.map(String).join(" › ") + " — " + issue.message);
      return;
    }
    if (!validBookingWindow(result.data)) {
      setTab("Général");
      setError("La date de fermeture doit suivre la date d’ouverture.");
      return;
    }
    setBusy(true);
    try {
      const saved = await saveOffer(original?.id || id.trim() || slug(fields.title), result.data, original?.revision);
      setFields(saved);
      setId(saved.id);
      onSaved(saved);
      setMessage(saved.status === "published" ? "Offre enregistrée et visible sur le site." : "Offre enregistrée.");
    } catch (err) { setError(err instanceof Error ? err.message : "Impossible d’enregistrer l’offre."); }
    finally { setBusy(false); }
  }

  return <form className={styles.editor} onSubmit={(e) => void submit(e)}>
    <header className={styles.top}>
      <div className={styles.topLine}>
        <div><h2>{original ? original.title : copy ? "Dupliquer une offre" : "Nouvelle offre"}</h2>
          <p>{offerStatusLabels[fields.status]}</p></div>
        <div className={styles.actions}>
          {original?.status === "published" && <a className={styles.secondary} target="_blank" rel="noreferrer"
            href={"/offers/" + encodeURIComponent(original.id)}><ExternalLink size={16} aria-hidden="true" /> Voir l’offre</a>}
          <button type="submit" className={styles.primary} disabled={busy || !!uploads}><Save size={16} aria-hidden="true" /> Enregistrer l’offre</button>
        </div>
      </div>
      <nav className={styles.tabs} aria-label="Rubriques de l’offre">{editorTabs.map((entry) => <button key={entry} type="button"
        disabled={!!uploads} aria-pressed={tab === entry} onClick={() => setTab(entry)}>{entry}</button>)}</nav>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {message && <p role="status" className={styles.notice}>{message}</p>}
    </header>
    <fieldset className={styles.surface} disabled={busy || uploads > 0}>
      <div className={styles.group}>
        {tab === "Général" && <>
          <Field label="Titre de l’offre" value={fields.title} maxLength={255} onChange={(value) => set("title", value)} />
          <div className={styles.grid}>
            <label className={styles.field}>Type<select aria-label="Type" value={fields.type} onChange={(e) => set("type", e.target.value as OfferFields["type"])}>
              {offerTypes.map((kind) => <option key={kind} value={kind}>{offerTypeLabels[kind]}</option>)}
            </select></label>
            <label className={styles.field}>Statut<select aria-label="Statut" value={fields.status} onChange={(e) => set("status", e.target.value as OfferFields["status"])}>
              {offerStatuses.map((status) => <option key={status} value={status}>{offerStatusLabels[status]}</option>)}
            </select></label>
            {original ? <p className={styles.muted}>Identifiant permanent · {original.id}</p>
              : <Field label="Identifiant personnalisé" value={id} onChange={setId} maxLength={100} hint="Laissez vide pour le créer à partir du titre." />}
            <Field type="number" label="Ordre d’affichage" value={String(fields.display_order)} onChange={(value) => set("display_order", Number(value))} />
            <Field label="Destination" value={editorial.destination ?? ""} onChange={(value) => setEditorial("destination", value)} maxLength={160} />
            <Field label="Catégorie affichée" value={fields.category ?? ""} onChange={(value) => set("category", value)} maxLength={80} />
            <Field label="Prix de base (DZD)" type="number" value={price} onChange={setPrice} />
            <Field label="Texte du tarif" value={fields.price_label ?? ""} onChange={(value) => set("price_label", value)} maxLength={160} />
            <Field label="Durée" value={fields.duration ?? ""} onChange={(value) => set("duration", value)} maxLength={100} />
          </div>
          <h3>Visibilité et demandes</h3>
          <label className={styles.check}><input type="checkbox" checked={fields.bookable !== false} onChange={(e) => set("bookable", e.target.checked)} /> Accepter les demandes de devis</label>
          <label className={styles.check}><input type="checkbox" checked={fields.featured ?? false} onChange={(e) => set("featured", e.target.checked)} /> Mettre cette offre en avant</label>
          <div className={styles.grid}>
            <Field label="Date d’ouverture" type="date" value={fields.opens_on ?? ""} onChange={(value) => set("opens_on", value || null)} />
            <Field label="Dernier jour de réservation" type="date" value={fields.closes_on ?? ""} onChange={(value) => set("closes_on", value || null)} />
          </div>
        </>}
        {tab === "Contenu" && <>
          <Field label="Surtitre" value={editorial.subtitle ?? ""} maxLength={200} onChange={(value) => setEditorial("subtitle", value)} />
          <Field label="Description de l’offre" value={fields.description ?? ""} rows={5} maxLength={4000} onChange={(value) => set("description", value)} />
          {fields.type === "omra" && <div className={styles.grid}>
            <Field label="Hôtel à La Mecque" value={fields.hotel_makkah ?? ""} onChange={(value) => set("hotel_makkah", value)} />
            <Field label="Hôtel à Médine" value={fields.hotel_madinah ?? ""} onChange={(value) => set("hotel_madinah", value)} />
          </div>}
          <Field label="Programme" value={itinerary} rows={5} onChange={setItinerary} hint="Un élément par ligne." />
          <Field label="Prestations incluses" value={inclusions} rows={5} onChange={setInclusions} hint="Un élément par ligne." />
        </>}
        {tab === "Documents" && <Field label="Pièces à préparer" value={documentsText} rows={8} onChange={setDocumentsText}
          hint="Un document par ligne. Cette liste est affichée sur la fiche publique de l’offre." />}
        {tab === "FAQ" && <EntryList label="Question" items={editorial.faq} max={15} onChange={(items) => setEditorial("faq", items)}
          create={() => ({ question: "", answer: "" })} render={(item, change) => <>
            <Field label="Question" value={item.question} onChange={(question) => change({ ...item, question })} maxLength={240} />
            <Field label="Réponse" value={item.answer} onChange={(answer) => change({ ...item, answer })} rows={3} maxLength={1500} />
          </>} />}
        {tab === "Médias" && <>
          <ImageField label="Photo principale" value={fields.image_url ?? ""} onChange={(value) => set("image_url", value)} {...imageProps} />
          <Field label="Galerie d’images" value={galleryText} rows={6} onChange={setGalleryText} hint="Une adresse d’image par ligne." />
          <ImageField uploadOnly label="Ajouter une photo à la galerie" value="" onChange={(url) => {
            if (url) setGalleryText((current) => [...lines(current), url].join("\n"));
          }} {...imageProps} />
        </>}
      </div>
    </fieldset>
  </form>;
}
