"use client";

import { ExternalLink, RotateCcw, Save, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { websiteContentSchema, type WebsiteContent } from "@/lib/site-editor/model";
import { DestinationsPanel, FaqPanel, HomePanel, IdentityPanel, NavigationPanel, PagesPanel, StudyOffersPanel } from "./WebsitePanels";
import styles from "./workspace.module.css";

const sections = {
  home: "Accueil", pages: "Pages", destinationCopy: "Guides de voyage", studyOffers: "Offres d’études", faqs: "FAQ", navigation: "Menus", brand: "Identité",
} as const;

type SiteSnapshot = { content: WebsiteContent; revision: string; published: WebsiteContent; publishedAt: string | null; destinations: { id: string; name: string }[]; studyDefaults: WebsiteContent['studyOffers'] };

export default function WebsiteEditor({ uploadPhoto, onDirty }: {
  uploadPhoto: (file: File) => Promise<string | null>;
  onDirty: (value: boolean) => void;
}) {
  const [section, setSection] = useState<keyof typeof sections>("home");
  const [snapshot, setSnapshot] = useState<SiteSnapshot | null>(null);
  const [draft, setDraft] = useState<WebsiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const dirty = Boolean(draft && snapshot && JSON.stringify(draft) !== JSON.stringify(snapshot.content));
  const unpublished = Boolean(draft && snapshot && JSON.stringify(draft) !== JSON.stringify(snapshot.published));

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/admin/website", { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        setSnapshot(data);
        setDraft(data.content);
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Impossible de charger le site.");
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void load();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    onDirty(dirty);
    if (!dirty) return;
    const confirmExit = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", confirmExit);
    return () => window.removeEventListener("beforeunload", confirmExit);
  }, [dirty, onDirty]);

  async function save(publish: boolean) {
    if (!draft || !snapshot || busy || uploads) return;
    setMessage("");
    setError("");
    const validated = websiteContentSchema.safeParse(draft);
    if (!validated.success) {
      const issue = validated.error.issues[0];
      const area = issue.path[0];
      if (typeof area === "string" && Object.hasOwn(sections, area)) setSection(area as keyof typeof sections);
      setError(issue.path.map(String).join(" › ") + " — " + issue.message);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/website", { method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: validated.data, revision: snapshot.revision, publish }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setDraft(validated.data);
      setSnapshot({ ...snapshot, content: validated.data, revision: result.revision,
        published: publish ? validated.data : snapshot.published, publishedAt: publish ? result.updatedAt : snapshot.publishedAt });
      setMessage(publish ? "Le site public a été mis à jour." : "Brouillon enregistré.");
    } catch (err) { setError(err instanceof Error ? err.message : "L’enregistrement a échoué."); }
    finally { setBusy(false); }
  }

  if (loading) return <p role="status">Chargement de l’éditeur…</p>;
  if (!draft || !snapshot) return <p role="alert" className={styles.error}>{error}</p>;

  function change<Key extends keyof WebsiteContent>(key: Key, value: WebsiteContent[Key]) {
    setDraft((current) => current ? { ...current, [key]: value } : current);
    setMessage("");
  }
  const media = { uploadPhoto, onPending: (pending: boolean) => setUploads((current) => current + (pending ? 1 : -1)) };
  return <section className={styles.editor} aria-label="Éditeur du site">
    <header className={styles.top}>
      <div className={styles.topLine}>
        <div><h2>Contenu public</h2><p>{dirty ? "Modifications non enregistrées" : unpublished ? "Brouillon enregistré, en attente de publication" : "Publié"}</p></div>
        <div className={styles.actions}>
          <a href="/" target="_blank" rel="noreferrer" className={styles.secondary}><ExternalLink size={16} aria-hidden="true" /> Voir le site</a>
          <a href="/api/admin/website/preview" target="_blank" rel="noreferrer" className={styles.secondary}><ExternalLink size={16} aria-hidden="true" /> Voir le brouillon enregistré</a>
          <button type="button" className={styles.secondary} disabled={busy || !!uploads || !unpublished} onClick={() => setDraft(snapshot.published)}><RotateCcw size={16} aria-hidden="true" /> Reprendre la version publiée</button>
          <button type="button" className={styles.secondary} disabled={busy || !!uploads || !dirty} onClick={() => void save(false)}><Save size={16} aria-hidden="true" /> Enregistrer le brouillon</button>
          <button type="button" className={styles.primary} disabled={busy || !!uploads || !unpublished} onClick={() => void save(true)}><Send size={16} aria-hidden="true" /> Publier le site</button>
        </div>
      </div>
      <nav className={styles.tabs} aria-label="Rubriques du site">
        {Object.entries(sections).map(([key, title]) => <button key={key} type="button" aria-pressed={section === key}
          disabled={busy || !!uploads} onClick={() => setSection(key as typeof section)}>{title}</button>)}
      </nav>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {message && <p role="status" className={styles.notice}>{message}</p>}
    </header>
    <fieldset className={styles.surface} disabled={busy || uploads > 0}>
      {section === "home" && <HomePanel value={draft.home} onChange={(value) => change("home", value)} {...media} />}
      {section === "pages" && <PagesPanel value={draft.pages} onChange={(value) => change("pages", value)} {...media} />}
      {section === "destinationCopy" && <DestinationsPanel destinations={snapshot.destinations} value={draft.destinationCopy} onChange={(value) => change("destinationCopy", value)} />}
      {section === "studyOffers" && <StudyOffersPanel defaults={snapshot.studyDefaults} value={draft.studyOffers} onChange={(value) => change("studyOffers", value)} />}
      {section === "faqs" && <FaqPanel value={draft.faqs} onChange={(value) => change("faqs", value)} />}
      {section === "navigation" && <NavigationPanel value={draft.navigation} onChange={(value) => change("navigation", value)} />}
      {section === "brand" && <IdentityPanel value={draft.brand} onChange={(value) => change("brand", value)} {...media} />}
    </fieldset>
  </section>;
}
