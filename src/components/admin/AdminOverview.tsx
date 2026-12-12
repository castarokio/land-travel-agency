import { ArrowRight, ArrowUpRight, Compass, GraduationCap, Inbox, Users } from "lucide-react";
import type { ReactNode } from "react";
import type { AdminTab } from "./AdminSidebar";
import { inquiryStatuses, type InquiryStatus } from "./inquiries";
import styles from "./admin.module.css";

type OverviewProps = {
  totals: { students: number; universities: number; packages: number; inquiries: Record<InquiryStatus, number> } | null;
  onOpen: (tab: AdminTab) => void;
  children: ReactNode;
};

export default function AdminOverview({ totals, onOpen, children }: OverviewProps) {
  const figures = totals ? [
    { id: "inquiries", title: "Nouvelles demandes", value: totals.inquiries.new, icon: Inbox },
    { id: "students", title: "Dossiers étudiants", value: totals.students, icon: Users },
    { id: "universities", title: "Universités", value: totals.universities, icon: GraduationCap },
    { id: "packages", title: "Offres de voyage", value: totals.packages, icon: Compass },
  ] as const : [];
  const openInquiries = totals?.inquiries.new;
  const inquiryTotal = totals ? Object.values(totals.inquiries).reduce((sum, value) => sum + value, 0) : 0;

  return (
    <div className={styles.overview}>
      <header className={styles.overviewHero}>
        <div>
          <h1>Tableau de bord</h1>
          <p>{openInquiries
            ? `${openInquiries.toLocaleString("fr-DZ")} ${openInquiries === 1 ? "nouvelle demande attend" : "nouvelles demandes attendent"} une réponse.`
            : totals ? "Aucune nouvelle demande à traiter." : "Retrouvez les demandes et les dossiers de l’agence."}</p>
          <button type="button" className={styles.heroAction} onClick={() => onOpen("inquiries")}>
            Ouvrir la boîte de réception <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      {totals && (
        <section className={styles.metrics} aria-label="Chiffres de l’agence">
          {figures.map(({ id, title, value, icon: Icon }) => (
            <button key={id} type="button" data-section={id} className={styles.metric} onClick={() => onOpen(id)}>
              <span className={styles.metricIcon}><Icon size={19} aria-hidden="true" /></span>
              <ArrowUpRight className={styles.metricArrow} size={17} aria-hidden="true" />
              <span className={styles.metricLabel}>{title}</span>
              <strong>{value.toLocaleString("fr-DZ")}</strong>
            </button>
          ))}
        </section>
      )}

      <div className={totals ? styles.overviewDetails : undefined}>
        {children}
        {totals && (
          <section className={styles.summary} aria-labelledby="summary-title">
            <h2 id="summary-title">Suivi des demandes</h2>
            <p><strong>{inquiryTotal.toLocaleString("fr-DZ")}</strong> {inquiryTotal === 1 ? "demande reçue" : "demandes reçues"}</p>
            <div className={styles.summaryBar} aria-hidden="true">
              {inquiryStatuses.filter(({ id }) => totals.inquiries[id] > 0).map(({ id }) => (
                <span key={id} data-status={id} style={{ flexGrow: totals.inquiries[id] }} />
              ))}
            </div>
            <dl className={styles.summaryList}>
              {inquiryStatuses.map(({ id, label }) => (
                <div key={id} data-status={id}>
                  <dt>{label}</dt><dd>{totals.inquiries[id].toLocaleString("fr-DZ")}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}
