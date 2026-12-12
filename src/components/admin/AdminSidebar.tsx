"use client";

import { ChevronRight, Compass, Globe2, GraduationCap, Inbox, LayoutDashboard, LogOut, PlaneTakeoff, Users } from "lucide-react";
import styles from "./admin.module.css";

export const adminSections = [
  { id: "overview", title: "Vue d’ensemble", short: "Accueil", icon: LayoutDashboard, search: "Rechercher une demande" },
  { id: "inquiries", title: "Demandes reçues", short: "Demandes", icon: Inbox, search: "Nom, téléphone ou service" },
  { id: "students", title: "Dossiers étudiants", short: "Dossiers", icon: Users, search: "Nom, e-mail ou numéro de dossier" },
  { id: "universities", title: "Universités", short: "Universités", icon: GraduationCap, search: "Nom, pays ou ville" },
  { id: "packages", title: "Offres de voyage", short: "Offres", icon: Compass, search: "Nom, type ou durée" },
  { id: "website", title: "Éditeur du site", short: "Site", icon: Globe2, search: "" },
] as const;

export type AdminTab = (typeof adminSections)[number]["id"];

type SidebarProps = {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  adminName: string;
  adminEmail: string;
  onLogout: () => void;
  canManageWebsite: boolean;
};

const navGroups = [
  { name: "Agence", sections: adminSections.slice(0, 3) },
  { name: "Catalogues", sections: adminSections.slice(3, 5) },
  { name: "Publication", sections: adminSections.slice(5) },
];

export default function AdminSidebar({ activeTab, onTabChange, adminName, adminEmail, onLogout, canManageWebsite }: SidebarProps) {
  const initials = adminName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.mark}><PlaneTakeoff size={21} aria-hidden="true" /></span>
        <div><strong>Land Travel</strong><small>Console de l’agence</small></div>
      </div>
      <nav className={styles.nav} aria-label="Rubriques de l’administration">
        {navGroups.filter(({ name }) => name !== "Publication" || canManageWebsite).map(({ name, sections }) => (
          <div key={name} className={styles.navGroup}>
            <p>{name}</p>
            {sections.map(({ id, title, short, icon: Icon }) => (
              <button key={id} type="button" onClick={() => onTabChange(id)} aria-pressed={activeTab === id} aria-label={title}>
                <Icon size={17} aria-hidden="true" />
                <span className={styles.navDesktopLabel}>{title}</span><span className={styles.navMobileLabel}>{short}</span>
                <ChevronRight size={14} className={styles.navArrow} aria-hidden="true" />
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className={styles.account}>
        <span className={styles.accountAvatar} aria-hidden="true">{initials}</span>
        <div className={styles.accountDetails}>
          <strong title={adminName}>{adminName}</strong>
          {adminEmail && <small title={adminEmail}>{adminEmail}</small>}
        </div>
        <button className={styles.signOut} type="button" onClick={onLogout} title="Se déconnecter" aria-label="Se déconnecter">
          <LogOut size={17} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
