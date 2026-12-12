"use client";

import { useState, type FormEvent } from "react";
import { Clock3, Save } from "lucide-react";
import { inquiryDate, inquiryStatuses, type Inquiry, type InquiryDecision, type InquiryPatch } from "./inquiries";
import { Field } from "./SiteFields";
import styles from "./workspace.module.css";

export const decisionLabels: Record<InquiryDecision, string> = { pending: "À décider", accepted: "Acceptée", declined: "Refusée" };

export function InquiryWorkflow({ inquiry, onSave }: { inquiry: Inquiry; onSave: (id: string, patch: InquiryPatch) => Promise<boolean> }) {
  const [priority, setPriority] = useState(inquiry.priority ?? "normal");
  const [decision, setDecision] = useState(inquiry.decision ?? "pending");
  const [note, setNote] = useState(inquiry.staff_note ?? "");
  const [busy, setBusy] = useState(false);
  const editable = Boolean(inquiry.revision);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !editable) return;
    setBusy(true);
    try { await onSave(inquiry.id, { priority, decision, staff_note: note }); }
    finally { setBusy(false); }
  }

  return <div className={styles.surface}>
    <h3>Suivi interne</h3>
    {!editable ? <p className={styles.muted}>La migration de suivi doit être appliquée pour modifier cette demande.</p> :
      <form onSubmit={submit} className={styles.group}>
        <div className={styles.grid}>
          <label className={styles.field}>Priorité<select aria-label="Priorité de la demande" value={priority} onChange={(e) => setPriority(e.target.value === "urgent" ? "urgent" : "normal")}>
            <option value="normal">Normale</option><option value="urgent">Urgente</option>
          </select></label>
          <label className={styles.field}>Décision<select aria-label="Décision de l’agence" value={decision} onChange={(e) => setDecision(e.target.value as InquiryDecision)}>
            {Object.entries(decisionLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
        </div>
        <Field label="Note interne" rows={4} value={note} onChange={setNote} maxLength={5000} />
        <button type="submit" className={styles.primary} disabled={busy}><Save size={16} aria-hidden="true" /> Enregistrer le suivi</button>
      </form>}
    {!!inquiry.activity?.length && (
      <details style={{ marginTop: 15 }}>
        <summary><Clock3 size={15} aria-hidden="true" style={{ display: "inline" }} /> Historique de la demande</summary>
        <ul className={styles.entries}>
          {inquiry.activity.map((entry, index) => <li key={entry.at + index} className={styles.muted}>
            <time dateTime={entry.at}>{inquiryDate(entry.at)}</time> · {inquiryStatuses.find(({ id }) => id === entry.status)?.label ?? "Mise à jour"}
            {" · "}{decisionLabels[entry.decision] ?? "À décider"}{entry.priority === "urgent" ? " · Urgente" : ""}{entry.noteEdited ? " · Note modifiée" : ""}
          </li>)}
        </ul>
      </details>
    )}
  </div>;
}
