"use client";

import { useState } from "react";
import { faqGroups, homeSections, pageLabels, pagePaths, studyOfferFields, type EditablePage, type WebsiteBlock, type WebsiteContent } from "@/lib/site-editor/model";
import { EntryList, Field, ImageField, MoveButtons, moved } from "./SiteFields";
import styles from "./workspace.module.css";

type SectionProps<Key extends keyof WebsiteContent> = {
  value: WebsiteContent[Key]; onChange: (value: WebsiteContent[Key]) => void;
};
type MediaSupport = { uploadPhoto: (file: File) => Promise<string | null>; onPending: (value: boolean) => void; };

type Action = { label: string; href: string };
function ActionFields({ value, onChange }: { value: Action; onChange: (value: Action) => void }) {
  return <div className={styles.grid}>
    <Field label="Texte du bouton" value={value.label} onChange={(label) => onChange({ ...value, label })} maxLength={80} />
    <Field label="Lien du bouton" value={value.href} onChange={(href) => onChange({ ...value, href })} maxLength={1000} />
  </div>;
}

export function IdentityPanel({ value, onChange, ...media }: SectionProps<"brand"> & MediaSupport) {
  const fields = [
    ["name", "Nom de l’agence"], ["tagline", "Description du site"], ["email", "E-mail public"],
    ["phone", "Téléphone"], ["whatsapp", "Numéro WhatsApp"], ["address", "Adresse"],
    ["hours", "Horaires"], ["admissionsEmail", "E-mail admissions"], ["supportEmail", "E-mail assistance"],
    ["instagram", "Instagram"], ["facebook", "Facebook"], ["linkedin", "LinkedIn"],
  ] as const;
  return <div className={styles.group}>
    <h3>Identité et coordonnées</h3>
    <ImageField label="Adresse du logo" value={value.logo} onChange={(logo) => onChange({ ...value, logo })} {...media} />
    <div className={styles.grid}>{fields.map(([key, label]) => <Field key={key} label={label} value={value[key]}
      onChange={(entry) => onChange({ ...value, [key]: entry })} />)}</div>
  </div>;
}

export function HomePanel({ value, onChange, ...media }: SectionProps<"home"> & MediaSupport) {
  const hero = value.hero;
  return <div className={styles.group}>
    <h3>Bannière d’accueil</h3>
    <Field label="Surtitre" value={hero.eyebrow} onChange={(eyebrow) => onChange({ ...value, hero: { ...hero, eyebrow } })} maxLength={100} />
    <Field label="Titre d’accueil" value={hero.title} maxLength={220} rows={3} hint="Une ligne par segment du titre."
      onChange={(title) => onChange({ ...value, hero: { ...hero, title } })} />
    <Field label="Introduction" value={hero.description} rows={3} maxLength={650} onChange={(description) => onChange({ ...value, hero: { ...hero, description } })} />
    <label className={styles.field}>Type de média<select value={hero.mediaType} onChange={(event) => onChange({
      ...value, hero: { ...hero, media: "", mediaType: event.target.value === "image" ? "image" : "video" },
    })}><option value="video">Vidéo</option><option value="image">Image</option></select></label>
    {hero.mediaType === "image"
      ? <ImageField label="Adresse de l’image" value={hero.media} onChange={(entry) => onChange({ ...value, hero: { ...hero, media: entry } })} {...media} />
      : <Field label="Adresse de la vidéo" value={hero.media} onChange={(entry) => onChange({ ...value, hero: { ...hero, media: entry } })} />}
    <ActionFields value={hero.action} onChange={(action) => onChange({ ...value, hero: { ...hero, action } })} />
    <div>
      <h3>Ordre et visibilité des sections</h3>
      {value.layout.map(({ id, visible }, index) => (
        <div key={id} className={styles.orderRow}>
          <label className={styles.check}><input type="checkbox" checked={visible} onChange={(event) =>
            onChange({ ...value, layout: value.layout.map((item) => item.id === id ? { ...item, visible: event.target.checked } : item) })}
          />{homeSections[id]}</label>
          <MoveButtons name={homeSections[id]} index={index} count={value.layout.length} onMove={(offset) =>
            onChange({ ...value, layout: moved(value.layout, index, offset) })} />
        </div>
      ))}
    </div>
    <h3>Blocs de l’accueil</h3>
    <BlocksPanel items={value.blocks} onChange={(blocks) => onChange({ ...value, blocks })} {...media} />
    <h3>Appel à l’action de fin de page</h3>
    <Field label="Titre de fin de page" value={value.closingTitle} maxLength={180} onChange={(closingTitle) => onChange({ ...value, closingTitle })} />
    <Field label="Texte de fin de page" value={value.closingText} rows={2} maxLength={450} onChange={(closingText) => onChange({ ...value, closingText })} />
    <ActionFields value={value.closingAction} onChange={(closingAction) => onChange({ ...value, closingAction })} />
  </div>;
}

export function PagesPanel({ value, onChange, ...media }: SectionProps<"pages"> & MediaSupport) {
  const [key, setKey] = useState<EditablePage>("about");
  const page = value[key];
  const save = (next: typeof page) => onChange({ ...value, [key]: next });
  return <div className={styles.group}>
    <label className={styles.field}>Page à modifier<select value={key} onChange={(e) => setKey(e.target.value as EditablePage)}>
      {Object.entries(pageLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select></label>
    <div className={styles.grid}>
      <Field label="Titre de la page" value={page.title} onChange={(title) => save({ ...page, title })} maxLength={180} hint="Vide pour garder le titre d’origine." />
      <Field label="Titre des résultats de recherche" value={page.seoTitle} onChange={(seoTitle) => save({ ...page, seoTitle })} maxLength={75} />
    </div>
    <Field label="Introduction de la page" value={page.description} onChange={(description) => save({ ...page, description })} maxLength={1200} rows={3} />
    <Field label="Description des résultats de recherche" value={page.seoDescription} onChange={(seoDescription) => save({ ...page, seoDescription })} maxLength={190} rows={2} />
    <h3>Blocs supplémentaires</h3>
    <BlocksPanel items={page.blocks} onChange={(blocks) => save({ ...page, blocks })} {...media} />
    <a className={styles.secondary} href={pagePaths[key]} target="_blank" rel="noreferrer">Ouvrir la page publique</a>
    <a className={styles.secondary} href={"/api/admin/website/preview?page=" + encodeURIComponent(pagePaths[key])} target="_blank" rel="noreferrer">Voir le brouillon de cette page</a>
  </div>;
}

function BlocksPanel({ items, onChange, ...media }: { items: WebsiteBlock[]; onChange: (items: WebsiteBlock[]) => void } & MediaSupport) {
  return <EntryList label="Bloc" items={items} onChange={onChange} max={12} getKey={(block) => block.id}
    create={() => ({ id: crypto.randomUUID(), title: "", text: "", image: "", action: { label: "", href: "" } })}
    render={(block, update) => <>
      <Field label="Titre du bloc" value={block.title} onChange={(title) => update({ ...block, title })} maxLength={160} />
      <Field label="Texte du bloc" value={block.text} onChange={(text) => update({ ...block, text })} maxLength={4000} rows={4} />
      <ImageField label="Image du bloc" value={block.image} onChange={(image) => update({ ...block, image })} {...media} />
      <ActionFields value={block.action} onChange={(action) => update({ ...block, action })} />
    </>} />;
}
export function NavigationPanel({ value, onChange }: SectionProps<"navigation">) {
  const [menu, setMenu] = useState<"desktop" | "mobile">("desktop");
  return <div className={styles.group}>
    <label className={styles.field}>Menu<select value={menu} onChange={(e) => setMenu(e.target.value === "mobile" ? "mobile" : "desktop")}>
      <option value="desktop">Ordinateur</option><option value="mobile">Mobile</option>
    </select></label>
    <EntryList label="Lien" items={value[menu]} onChange={(items) => onChange({ ...value, [menu]: items })} max={12}
      create={() => ({ label: "", href: "", children: [] })}
      render={(item, update) => <>
        <div className={styles.grid}>
          <Field label="Libellé" value={item.label} onChange={(label) => update({ ...item, label })} maxLength={60} />
          <Field label="Adresse" value={item.href} onChange={(href) => update({ ...item, href })} />
        </div>
        <EntryList label="Sous-lien" items={item.children ?? []} onChange={(children) => update({ ...item, children })} max={8}
          create={() => ({ label: "", href: "" })} render={(child, replace) => <div className={styles.grid}>
            <Field label="Libellé du sous-lien" value={child.label} onChange={(label) => replace({ ...child, label })} maxLength={60} />
            <Field label="Adresse du sous-lien" value={child.href} onChange={(href) => replace({ ...child, href })} />
          </div>} />
      </>} />
    <h3>Bouton principal du menu</h3>
    <ActionFields value={value.button} onChange={(button) => onChange({ ...value, button })} />
  </div>;
}

export function FaqPanel({ value, onChange }: SectionProps<"faqs">) {
  const [category, setCategory] = useState<keyof WebsiteContent["faqs"]>("home");
  return <div className={styles.group}>
    <label className={styles.field}>Sujet<select value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
      {Object.entries(faqGroups).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select></label>
    <EntryList label="Question" items={value[category]} max={30} onChange={(items) => onChange({ ...value, [category]: items })}
      create={() => ({ question: "", answer: "" })} render={(item, update) => <>
        <Field label="Question" value={item.question} onChange={(question) => update({ ...item, question })} maxLength={200} />
        <Field label="Réponse" value={item.answer} onChange={(answer) => update({ ...item, answer })} maxLength={2500} rows={3} />
      </>} />
  </div>;
}

const guideFields = [
  ["name", "Nom"], ["shortDesc", "Résumé"], ["intro", "Description"], ["duration", "Durée"], ["price", "Tarif affiché"],
] as const;

export function DestinationsPanel({ value, onChange, destinations }: SectionProps<"destinationCopy"> & { destinations: { id: string; name: string }[] }) {
  const [key, setKey] = useState(destinations[0]?.id ?? "");
  if (!destinations.length) return <p className={styles.muted}>Aucun guide disponible.</p>;
  const copy = value[key] ?? { name: "", shortDesc: "", intro: "", duration: "", price: "" };
  return <div className={styles.group}>
    <label className={styles.field}>Guide<select value={key} onChange={(e) => setKey(e.target.value)}>
      {destinations.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
    </select></label>
    <p className={styles.muted}>Laissez un champ vide pour reprendre le texte d’origine du guide.</p>
    {guideFields.map(([field, label]) => <Field key={field} label={label} value={copy[field]} rows={field === "intro" ? 4 : undefined}
      onChange={(entry) => onChange({ ...value, [key]: { ...copy, [field]: entry } })} />)}
    <a href={"/services/tourism/destinations/" + encodeURIComponent(key)} className={styles.secondary} target="_blank" rel="noreferrer">Ouvrir le guide</a>
  </div>;
}

const studyTextGroups = {
  "Présentation": ["serviceTitle", "serviceSubtitle", "serviceName", "category", "status", "level", "agencyFee", "originalFee",
    "discountBadge", "duration", "format", "openingDate", "startDate", "deadline", "serviceLanguage", "location", "admissionType",
    "schoolStart", "reqLevel", "popularSpecs"],
  "Contenu": ["description", "aboutText", "audienceText", "whyService", "fraisText", "afterPayment", "processingDelay",
    "importantNotes", "documentIntro", "refundPolicy", "supportText"],
} as const;
type StudyData = WebsiteContent["studyOffers"][string];
type StudyOfferDefaults = Record<string, StudyData>;

export function StudyOffersPanel({ value, onChange, defaults }: SectionProps<"studyOffers"> & { defaults: StudyOfferDefaults }) {
  const [country, setCountry] = useState(Object.keys(defaults)[0] ?? "");
  const [active, setActive] = useState<"Présentation" | "Contenu" | "Dossier" | "FAQ">("Présentation");
  const own = value[country] ?? {};
  const merged = { ...defaults[country], ...own };
  const update = (overrides: StudyData) => onChange({ ...value, [country]: { ...own, ...overrides } });

  if (!country) return <p>Aucune offre d’études disponible.</p>;
  return <div className={styles.group}>
    <label className={styles.field}>Offre d’études<select value={country} onChange={(e) => setCountry(e.target.value)}>
      {Object.entries(defaults).map(([id, row]) => <option value={id} key={id}>{row.serviceTitle || row.serviceName || id}</option>)}
    </select></label>
    <nav className={styles.tabs} aria-label="Rubriques de l’offre d’études">
      {(["Présentation", "Contenu", "Dossier", "FAQ"] as const).map((label) =>
        <button key={label} type="button" aria-pressed={active === label} onClick={() => setActive(label)}>{label}</button>)}
    </nav>
    {active === "Présentation" && <label className={styles.check}>
      <input type="checkbox" checked={merged.accepting !== false} onChange={(e) => update({ accepting: e.target.checked })} /> Accepter les candidatures
    </label>}
    {(active === "Présentation" || active === "Contenu") && <div className={active === "Présentation" ? styles.grid : styles.group}>
      {studyTextGroups[active].map((name) => <Field key={name} label={studyOfferFields[name]} value={merged[name] ?? ""}
        rows={active === "Contenu" ? 3 : undefined} maxLength={4000} onChange={(text) => update({ [name]: text })} />)}
    </div>}
    {active === "Dossier" && <>
      <StringEntries label="Prestation" items={merged.servicesInclus ?? []} onChange={(servicesInclus) => update({ servicesInclus })} />
      <StringEntries label="Condition" items={merged.conditions ?? []} onChange={(conditions) => update({ conditions })} />
      <EntryList label="Document" items={merged.documents ?? []} max={25} onChange={(documents) => update({ documents })}
        create={() => ({ name: "", type: "Obligatoire" as const, desc: "" })} render={(item, change) => <>
          <Field label="Nom du document" value={item.name} onChange={(name) => change({ ...item, name })} maxLength={180} />
          <label className={styles.field}>Obligation<select value={item.type} onChange={(e) => change({ ...item, type: e.target.value === "Facultatif" ? "Facultatif" : "Obligatoire" })}>
            <option>Obligatoire</option><option>Facultatif</option></select></label>
          <Field label="Détail du document" value={item.desc ?? ""} onChange={(desc) => change({ ...item, desc })} maxLength={700} />
        </>} />
    </>}
    {active === "FAQ" && <EntryList label="Question" items={merged.faqs ?? []} max={25}
      onChange={(faqs) => update({ faqs })} create={() => ({ question: "", answer: "" })} render={(item, change) => <>
        <Field label="Question" value={item.question} onChange={(question) => change({ ...item, question })} maxLength={200} />
        <Field label="Réponse" value={item.answer} onChange={(answer) => change({ ...item, answer })} rows={3} maxLength={2500} />
      </>} />}
    <a className={styles.secondary} href={"/universities/" + encodeURIComponent(country)} target="_blank" rel="noreferrer">Ouvrir l’offre publique</a>
  </div>;
}

function StringEntries({ label, items, onChange }: { label: string; items: string[]; onChange: (items: string[]) => void }) {
  return <EntryList label={label} items={items} onChange={onChange} max={25} create={() => ""}
    render={(item, set) => <Field label={label} value={item} onChange={set} maxLength={400} />} />;
}
