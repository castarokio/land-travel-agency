"use client";
import { Download } from "lucide-react";
import { InquiryWorkflow, decisionLabels } from "./InquiryWorkflow";
import workspace from "./workspace.module.css";

import { useState } from "react";
import { Archive, ArchiveRestore, Check, Inbox } from "lucide-react";
import { inquiryDate, inquiryInitials, inquiryService, inquiryStatus, inquiryStatuses, type Inquiry, type InquiryPatch, type InquiryStatus } from "./inquiries";
import styles from "./admin.module.css";

interface InboxProps {
  inquiries: Inquiry[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: InquiryPatch) => Promise<boolean>;
}

export default function InquiryInbox({ inquiries, selectedId, onSelect, onUpdate }: InboxProps) {
  const [filter, setFilter] = useState<InquiryStatus | "all">("all");
  const [updating, setUpdating] = useState(false);
  const [decision, setDecision] = useState("all");
  const [urgent, setUrgent] = useState(false);
  const visible = inquiries.filter((inquiry) => (filter === "all" || inquiryStatus(inquiry.status) === filter)
    && (decision === "all" || (inquiry.decision ?? "pending") === decision)
    && (!urgent || inquiry.priority === "urgent"));
  const selected = visible.find(({ id }) => id === selectedId) ?? visible[0];
  const status = selected && inquiryStatus(selected.status);
  const statusLabel = (value: InquiryStatus) => inquiryStatuses.find(({ id }) => id === value)?.label;

  async function update(status: InquiryStatus) {
    if (!selected || updating) return;
    setUpdating(true);
    try {
      await onUpdate(selected.id, { status });
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className={styles.inbox}>
      <section className={styles.inboxList} aria-labelledby="inbox-title">
        <header className={styles.panelHeader}>
          <div>
            <h2 id="inbox-title">Boîte de réception</h2>
            <p aria-live="polite">{visible.length} {visible.length === 1 ? "demande" : "demandes"}</p>
          </div>
          <label>
            <span className={styles.visuallyHidden}>Filtrer par statut</span>
            <select value={filter} onChange={(event) => setFilter(event.target.value as InquiryStatus | "all")}>
              <option value="all">Tous les statuts</option>
              {inquiryStatuses.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <div className={workspace.actions}>
            <label><span className={styles.visuallyHidden}>Décision</span>
              <select value={decision} onChange={(event) => setDecision(event.target.value)}>
                <option value="all">Toutes les décisions</option>
                {Object.entries(decisionLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <label className={workspace.check}><input type="checkbox" checked={urgent} onChange={(event) => setUrgent(event.target.checked)} /> Urgentes</label>
            <a className={workspace.secondary} href="/api/admin/inquiries/export"><Download size={15} aria-hidden="true" /> Exporter en CSV</a>
          </div>
        </header>
        <ul className={styles.inboxRows}>
          {visible.map((inquiry) => {
            const rowStatus = inquiryStatus(inquiry.status);
            return (
              <li key={inquiry.id}>
                <button type="button" aria-pressed={selected?.id === inquiry.id}
                  onClick={() => onSelect(inquiry.id)} className={styles.inboxRow}>
                  <span className={styles.inboxPerson}>
                    <span className={styles.contactAvatar} aria-hidden="true">{inquiryInitials(inquiry.name)}</span>
                    <span><strong>{inquiry.name}</strong><small>{inquiryService(inquiry.service_type)}{inquiry.priority === "urgent" && " · Urgente"}</small></span>
                  </span>
                  <span><time dateTime={inquiry.created_at}>{inquiryDate(inquiry.created_at)}</time>
                    <span className={styles.status} data-status={rowStatus}>{statusLabel(rowStatus)}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
        {visible.length === 0 && <p className={styles.empty}>Aucune demande ne correspond à la recherche ou au statut choisi.</p>}
      </section>

      {selected && status ? (
        <section className={styles.inboxDetail} aria-labelledby="inquiry-detail-title">
          <header className={styles.panelHeader}>
            <div className={styles.detailPerson}>
              <span className={styles.contactAvatar} aria-hidden="true">{inquiryInitials(selected.name)}</span>
              <div>
                <h2 id="inquiry-detail-title">{selected.name}</h2>
                <p>{inquiryService(selected.service_type)} · {inquiryDate(selected.created_at)}</p>
              </div>
            </div>
            <span className={styles.status} data-status={status}>{statusLabel(status)}</span>
          </header>
          <dl className={styles.inquiryFacts}>
            <div><dt>Projet</dt><dd>{selected.destination_or_package || "Non précisé"}</dd></div>
            <div><dt>E-mail</dt><dd>{selected.email ? <a href={"mailto:" + selected.email}>{selected.email}</a> : "Non renseigné"}</dd></div>
            <div><dt>Téléphone</dt><dd>{selected.phone ? <a href={"tel:" + selected.phone.replace(/[^+\d]/g, "")}>{selected.phone}</a> : "Non renseigné"}</dd></div>
            <div><dt>Contact préféré</dt><dd>{selected.preferred_contact === "whatsapp" ? "WhatsApp" : selected.preferred_contact === "email" ? "E-mail" : selected.preferred_contact === "phone" ? "Téléphone" : "Non précisé"}</dd></div>
          </dl>
          <div className={styles.inquiryMessage}>
            <h3>Message</h3>
            <p>{selected.message || "Aucun message joint."}</p>
          </div>
          {selected.study_offer_id && <a href={"/universities/" + encodeURIComponent(selected.study_offer_id)} className={workspace.secondary}
            target="_blank" rel="noreferrer">Voir l’offre d’études liée</a>}
          {selected.offer_id && <a href={"/offers/" + encodeURIComponent(selected.offer_id)} className={workspace.secondary} target="_blank" rel="noreferrer">Voir l’offre liée</a>}
          <div className={styles.inquiryActions}>
            {status === "new" && <button type="button" className={styles.primaryAction} disabled={updating} onClick={() => void update("contacted")}><Check size={17} aria-hidden="true" />Marquer comme contactée</button>}
            {status === "archived" ? (
              <button type="button" disabled={updating} onClick={() => void update("new")}><ArchiveRestore size={16} aria-hidden="true" />Rouvrir la demande</button>
            ) : (
              <button type="button" disabled={updating} onClick={() => void update("archived")}><Archive size={16} aria-hidden="true" />Archiver</button>
            )}
          </div>
          <InquiryWorkflow key={selected.id} inquiry={selected} onSave={onUpdate} />
        </section>
      ) : (
        <div className={styles.inboxDetail + " " + styles.empty}><Inbox size={28} aria-hidden="true" /><p>Aucune demande à afficher.</p></div>
      )}
    </div>
  );
}
