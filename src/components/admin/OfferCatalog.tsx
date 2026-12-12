"use client";

import { Archive, ChevronLeft, Copy, ExternalLink, Edit, Plus, Star } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { defaultOfferImages, offerAvailability, offerPrice, offerStatuses, offerStatusLabels, offerTypeLabels, offerTypes, type Offer } from "@/lib/offers/model";
import { OfferWorkspaceEditor, saveOffer } from "./OfferWorkspaceEditor";
import styles from "./admin.module.css";
import workspace from "./workspace.module.css";

type Editor = { original?: Offer; copy?: Offer };

export default function OfferCatalog({ offers, canEdit, onSaved, uploadPhoto }: {
  offers: Offer[]; canEdit: boolean; onSaved: (offer: Offer) => void; uploadPhoto: (file: File) => Promise<string | null>;
}) {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const shown = offers.filter((offer) => (type === "all" || offer.type === type) && (status === "all" || offer.status === status));

  async function archive(offer: Offer) {
    if (busy || !window.confirm(`Archiver « ${offer.title} » et la retirer du site public ?`)) return;
    setBusy(offer.id);
    setError("");
    try { onSaved(await saveOffer(offer.id, { ...offer, status: "archived" }, offer.revision)); }
    catch (err) { setError(err instanceof Error ? err.message : "Impossible d’archiver l’offre."); }
    finally { setBusy(null); }
  }

  if (editor) return <section className={workspace.editor}>
    <button type="button" className={workspace.secondary} onClick={() => setEditor(null)}><ChevronLeft size={17} aria-hidden="true" /> Retour au catalogue</button>
    <OfferWorkspaceEditor original={editor.original} copy={editor.copy} uploadPhoto={uploadPhoto}
      onSaved={(offer) => { onSaved(offer); setEditor({ original: offer }); }} />
  </section>;

  return (
    <section className={styles.catalogListing} aria-labelledby="package-catalog-title">
      <div className={styles.catalogHeader}>
        <div><h2 id="package-catalog-title">Offres du catalogue</h2><p role="status">{shown.length} offre{shown.length === 1 ? "" : "s"}</p></div>
        {canEdit && <button type="button" onClick={() => setEditor({})} className={workspace.primary}><Plus size={17} aria-hidden="true" /> Ajouter une offre</button>}
      </div>
      <div className={workspace.filters}>
        <label>Catégorie<select aria-label="Filtrer par catégorie d’offre" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">Toutes</option>{offerTypes.map((kind) => <option key={kind} value={kind}>{offerTypeLabels[kind]}</option>)}
        </select></label>
        <label>Statut<select aria-label="Filtrer par statut d’offre" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Tous</option>{offerStatuses.map((entry) => <option key={entry} value={entry}>{offerStatusLabels[entry]}</option>)}
        </select></label>
      </div>
      {error && <p role="alert" className={workspace.error}>{error}</p>}
      {!shown.length ? <p className={styles.empty}>Aucune offre ne correspond aux filtres.</p> :
        <ul className={styles.catalogCards}>
          {shown.map((offer) => {
            const availability = offerAvailability(offer);
            return <li key={offer.id} className={`${styles.surface} ${styles.packageCard}`} data-type={offer.type}>
              <div className={styles.packageCover}>
                <Image unoptimized src={offer.image_url || defaultOfferImages[offer.type]} fill sizes="(max-width: 600px) 100vw, 390px" alt="" />
                <span>{offerTypeLabels[offer.type]}</span>
              </div>
              <div className={styles.packageBody}>
                <div className={styles.offerCardHeading}>
                  <h3>{offer.title}</h3><span className={styles.offerStatus} data-state={offer.status}>{offerStatusLabels[offer.status]}</span>
                </div>
                <dl className={styles.catalogFacts}>
                  <div><dt>Durée</dt><dd>{offer.duration || "À préciser"}</dd></div>
                  <div><dt>Tarif</dt><dd>{offerPrice(offer)}</dd></div>
                </dl>
                <div className={workspace.actions}>
                  {offer.featured && <span title="Mise en avant"><Star size={15} aria-label="Mise en avant" /></span>}
                  {offer.status === "published" && <span className={workspace.muted}>
                    {availability === "open" ? "Demandes ouvertes" : availability === "upcoming" ? "Ouverture programmée" : "Demandes fermées"}
                  </span>}
                </div>
                <div className={workspace.actions}>
                  {canEdit && <button type="button" className={workspace.primary} onClick={() => setEditor({ original: offer })}
                    aria-label={"Modifier " + offer.title}><Edit size={15} aria-hidden="true" /> Modifier</button>}
                  {canEdit && <button type="button" className={workspace.secondary} onClick={() => setEditor({ copy: offer })}
                    aria-label={"Dupliquer " + offer.title}><Copy size={15} aria-hidden="true" /></button>}
                  {offer.status === "published" && <a className={workspace.secondary} href={"/offers/" + encodeURIComponent(offer.id)}
                    target="_blank" rel="noreferrer" aria-label={"Voir " + offer.title}><ExternalLink size={15} aria-hidden="true" /></a>}
                  {canEdit && offer.status !== "archived" && <button type="button" className={workspace.secondary} disabled={busy === offer.id}
                    onClick={() => void archive(offer)} aria-label={"Archiver " + offer.title}><Archive size={15} aria-hidden="true" /></button>}
                </div>
              </div>
            </li>;
          })}
        </ul>
      }
    </section>
  );
}
