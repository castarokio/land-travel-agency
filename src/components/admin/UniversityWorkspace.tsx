"use client";

import Image from "next/image";
import { GraduationCap, Plus, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { safeImage } from "@/lib/offers/model";
import { Field, ImageField } from "./SiteFields";
import styles from "./workspace.module.css";
import cards from "./admin.module.css";

export type UniversityRow = {
  id: string; name: string; country: string; city: string; language: string | null; tuition_range: string | null;
  logo_url: string | null; cover_url?: string | null; programs: string[] | null;
  rank?: number | null; ranking_label?: string | null; badge?: string | null; published?: boolean;
};

const empty: UniversityRow = {
  id: "", name: "", country: "", city: "", language: "", tuition_range: "", programs: [], logo_url: "",
  cover_url: "", ranking_label: "", published: false, badge: "",
};

export function UniversityWorkspace({ rows, canEdit, uploadPhoto, onSaved }: {
  rows: UniversityRow[]; canEdit: boolean; uploadPhoto: (file: File) => Promise<string | null>;
  onSaved: (row: UniversityRow) => void;
}) {
  const [editing, setEditing] = useState<UniversityRow | "new" | null>(null);
  if (editing) return <section className={styles.editor}>
    <button type="button" className={styles.secondary} onClick={() => setEditing(null)}>Retour aux universités</button>
    <UniversityEditor key={editing === "new" ? "new" : editing.id} current={editing === "new" ? null : editing}
      uploadPhoto={uploadPhoto} onSaved={(row) => { onSaved(row); setEditing(null); }} />
  </section>;
  return <section className={styles.editor} aria-labelledby="university-catalog-title">
    <header className={cards.catalogHeader}>
      <div><h2 id="university-catalog-title">Universités du catalogue</h2><p role="status">{rows.length} établissement{rows.length === 1 ? "" : "s"}</p></div>
      {canEdit && <button type="button" className={styles.primary} onClick={() => setEditing("new")}><Plus size={17} aria-hidden="true" /> Ajouter une université</button>}
    </header>
    {!rows.length ? <p className={cards.empty}>Aucun établissement trouvé.</p> : <ul className={cards.catalogCards}>
      {rows.map((row) => <li key={row.id} className={`${cards.surface} ${cards.universityCard}`}>
        <div className={cards.catalogIdentity}>
          <span className={cards.universityLogo}>{row.logo_url
            ? <Image unoptimized width={44} height={44} src={row.logo_url} alt="" />
            : <GraduationCap size={23} aria-hidden="true" />}</span>
          <div><h3>{row.name}</h3><p>{[row.city, row.country].filter(Boolean).join(", ")}</p></div>
        </div>
        <dl className={cards.catalogFacts}>
          <div><dt>Frais</dt><dd>{row.tuition_range || "À préciser"}</dd></div>
          <div><dt>Programmes</dt><dd>{row.programs?.length ?? 0}</dd></div>
        </dl>
        <div className={styles.actions}>
          <span className={cards.offerStatus} data-state={row.published === false ? "draft" : "published"}>
            {row.published === false ? "Masquée" : "Publiée"}
          </span>
          {canEdit && <button type="button" className={styles.secondary} onClick={() => setEditing(row)} aria-label={"Modifier " + row.name}>Modifier</button>}
        </div>
      </li>)}
    </ul>}
  </section>;
}

function UniversityEditor({ current, uploadPhoto, onSaved }: {
  current: UniversityRow | null; uploadPhoto: (file: File) => Promise<string | null>; onSaved: (row: UniversityRow) => void;
}) {
  const [draft, setDraft] = useState(current ?? empty);
  const [programs, setPrograms] = useState(current?.programs?.join("\n") ?? "");
  const [busy, setBusy] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [error, setError] = useState("");
  const media = { uploadPhoto, onPending: (pending: boolean) => setUploads((n) => n + (pending ? 1 : -1)) };
  function set<Key extends keyof UniversityRow>(key: Key, value: UniversityRow[Key]) {
    setDraft((row) => ({ ...row, [key]: value }));
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || uploads) return;
    const name = draft.name.trim();
    const country = draft.country.trim();
    const id = current?.id || (draft.id.trim() || name).normalize("NFD").replace(/\p{Diacritic}/gu,"")
      .toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,100).replace(/^-|-$/g,"");
    if (!id || !name || !country || !safeImage(draft.logo_url) || !safeImage(draft.cover_url || null)) {
      setError("Vérifiez le nom, le pays et les adresses des images.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const table = createClient().from("universities");
      const content = {
        name, country, city: draft.city.trim(), language: draft.language, tuition_range: draft.tuition_range,
        logo_url: draft.logo_url || null, cover_url: draft.cover_url || null, ranking_label: draft.ranking_label || null,
        badge: draft.badge || null, published: draft.published !== false,
        programs: programs.split("\n").map((line) => line.trim()).filter(Boolean),
      };
      const query = current ? table.update(content).eq("id", id) : table.insert({ ...content, id });
      const { data, error: failure } = await query.select("*").single();
      if (failure) throw new Error(failure.code === "23505" ? "Cet identifiant est déjà utilisé." : "Impossible d’enregistrer l’établissement.");
      onSaved(data);
    } catch (err) { setError(err instanceof Error ? err.message : "L’enregistrement a échoué."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className={styles.editor}>
    <div className={styles.top}>
      <div className={styles.topLine}><h2>{current?.name ?? "Nouvelle université"}</h2>
        <button type="submit" className={styles.primary} disabled={busy || uploads > 0}><Save size={16} aria-hidden="true" /> Enregistrer l’université</button>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </div>
    <fieldset disabled={busy || uploads > 0} className={styles.surface}>
      <div className={styles.group}>
        <div className={styles.grid}>
          <Field label="Nom de l’université" value={draft.name} maxLength={255} onChange={(v) => set("name",v)} />
          {!current && <Field label="Identifiant personnalisé" value={draft.id} maxLength={100} onChange={(v) => set("id",v)} />}
          <Field label="Pays" value={draft.country} maxLength={100} onChange={(v) => set("country",v)} />
          <Field label="Ville" value={draft.city} maxLength={100} onChange={(v) => set("city",v)} />
          <Field label="Langue" value={draft.language ?? ""} maxLength={100} onChange={(v) => set("language",v)} />
          <Field label="Frais annuels" value={draft.tuition_range ?? ""} maxLength={100} onChange={(v) => set("tuition_range",v)} />
          <Field label="Classement affiché" value={draft.ranking_label ?? ""} maxLength={140} onChange={(v) => set("ranking_label",v)} />
          <Field label="Badge affiché" value={draft.badge ?? ""} maxLength={80} onChange={(v) => set("badge",v)} />
        </div>
        <Field label="Programmes" value={programs} onChange={setPrograms} rows={6} hint="Un programme par ligne." />
        <div className={styles.grid}>
          <ImageField label="Logo" value={draft.logo_url ?? ""} onChange={(v) => set("logo_url",v)} {...media} />
          <ImageField label="Image de couverture" value={draft.cover_url ?? ""} onChange={(v) => set("cover_url",v)} {...media} />
        </div>
        <label className={styles.check}><input type="checkbox" checked={draft.published !== false} onChange={(e) => set("published",e.target.checked)} /> Publier dans l’annuaire</label>
      </div>
    </fieldset>
  </form>;
}
