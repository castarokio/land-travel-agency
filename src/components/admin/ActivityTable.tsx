"use client";

import { useState } from "react";
import { ChevronRight, Inbox, Printer } from "lucide-react";
import { inquiryDate, inquiryInitials, inquiryService, inquiryStatus, inquiryStatuses, type Inquiry } from "./inquiries";
import styles from "./admin.module.css";

interface ActivityTableProps {
  inquiries: Inquiry[];
  onSelectInquiry: (inquiry: Inquiry) => void;
}

export default function ActivityTable({ inquiries, onSelectInquiry }: ActivityTableProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");

  const now = new Date();
  let periodStart: Date | undefined;
  if (timeFilter !== "all") {
    periodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (timeFilter === "week") periodStart.setDate(periodStart.getDate() - (periodStart.getDay() + 6) % 7);
    if (timeFilter === "month") periodStart.setDate(1);
  }

  const filteredInquiries = inquiries.filter((item) => {
    if (statusFilter !== "all" && inquiryStatus(item.status) !== statusFilter) return false;
    if (!periodStart) return true;
    const submitted = new Date(item.created_at);
    return submitted >= periodStart && submitted <= now;
  });

  return (
    <section className={styles.activity} aria-labelledby="activity-title">
      <header className={styles.activityHeader}>
        <h2 id="activity-title">Dernières demandes</h2>
        <div className={styles.filters}>
          <select aria-label="Statut de la demande" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">Tous les statuts</option>
            {inquiryStatuses.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
          <select aria-label="Période" value={timeFilter} onChange={(event) => setTimeFilter(event.target.value)}>
            <option value="all">Toute période</option>
            <option value="today">Aujourd’hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
          </select>
          <button type="button" className={styles.iconButton} title="Imprimer" aria-label="Imprimer" onClick={() => window.print()}>
            <Printer size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      {filteredInquiries.length === 0 ? (
        <div className={styles.empty}><Inbox size={23} aria-hidden="true" /><p>Aucune demande trouvée.</p></div>
      ) : (
        <div className={styles.activityScroller}>
          <table>
            <thead><tr><th scope="col">Contact</th><th scope="col">Service</th><th scope="col">Reçue le</th><th scope="col">Statut</th></tr></thead>
            <tbody>
              {filteredInquiries.map((item) => {
                const status = inquiryStatus(item.status);
                const name = item.name || "Prospect Land Travel";
                return (
                  <tr key={item.id}>
                    <td>
                      <button type="button" className={styles.activityContact} onClick={() => onSelectInquiry(item)}>
                        <span className={styles.contactAvatar} aria-hidden="true">{inquiryInitials(name)}</span>
                        <span><strong>{name}</strong>{(item.email || item.phone) && <small>{item.email || item.phone}</small>}</span>
                        <ChevronRight size={14} aria-hidden="true" />
                      </button>
                    </td>
                    <td>{inquiryService(item.service_type)}</td>
                    <td><time dateTime={item.created_at}>{inquiryDate(item.created_at)}</time></td>
                    <td><span className={styles.status} data-status={status}>{inquiryStatuses.find(({ id }) => id === status)?.label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
