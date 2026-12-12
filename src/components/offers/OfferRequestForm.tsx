"use client";

import { useState, type FormEvent } from "react";
import { submitOfferInquiry } from "@/lib/offers/inquiry-client";
import type { OfferType } from "@/lib/offers/model";
import styles from "@/components/admin/workspace.module.css";

export function OfferRequestForm({ id, type }: { id: string; type: OfferType | "study" }) {
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<"idle" | "error" | "sent">("idle");
  const [message, setMessage] = useState("");
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setStatus("idle");
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "");
    const error = await submitOfferInquiry(id, { name: value("name"), email: value("email"), phone: value("phone"), notes: value("notes") },
      value("date"), type === "study" ? "1" : value("group"), type === "study" ? "study" : "travel");
    if (error) setMessage(error);
    setStatus(error ? "error" : "sent");
    setPending(false);
  }
  if (status === "sent") return <p className={styles.notice} role="status">Demande enregistrée. L’agence vous contactera pour la suite.</p>;
  return (
    <form onSubmit={send}>
      <fieldset disabled={pending} className={styles.group}>
        <div className={styles.grid}>
          <label className={styles.field}>Nom complet<input name="name" autoComplete="name" required minLength={3} maxLength={255} /></label>
          <label className={styles.field}>E-mail<input name="email" type="email" autoComplete="email" required maxLength={255} /></label>
          <label className={styles.field}>Téléphone<input name="phone" type="tel" autoComplete="tel" required minLength={8} maxLength={100} /></label>
          {type !== "study" && <label className={styles.field}>Nombre de participants<input name="group" type="number" required min={1} max={99} defaultValue={1} /></label>}
        </div>
        <label className={styles.field}>{type === "study" ? "Rentrée souhaitée" : type === "omra" ? "Mois de départ souhaité" : "Date de départ souhaitée"}
          <input type={type === "omra" || type === "study" ? "month" : "date"} name="date" required /></label>
        <label className={styles.field}>Votre message<textarea name="notes" rows={4} maxLength={4000} /></label>
        {status === "error" && <p className={styles.error} role="alert">{message}</p>}
        <button type="submit" className={styles.primary}>{pending ? "Envoi…" : "Envoyer la demande"}</button>
      </fieldset>
    </form>
  );
}
