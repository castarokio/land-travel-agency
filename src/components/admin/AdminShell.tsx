"use client";

import type { ReactNode } from "react";
import AdminSidebar, { adminSections, type AdminTab } from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import styles from "./admin.module.css";

interface AdminShellProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  adminName: string;
  adminEmail: string;
  isDemo: boolean;
  canManageWebsite: boolean;
  onLogout: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  children: ReactNode;
}

export default function AdminShell({
  activeTab, onTabChange, adminName, adminEmail, isDemo, canManageWebsite, onLogout, searchQuery, onSearchChange, children,
}: AdminShellProps) {
  const section = adminSections.find(({ id }) => id === activeTab) ?? adminSections[0];
  const SectionIcon = section.icon;

  return (
    <div className={styles.shell}>
      <AdminSidebar activeTab={activeTab} onTabChange={onTabChange} adminName={adminName} adminEmail={adminEmail} canManageWebsite={canManageWebsite} onLogout={onLogout} />
      <div className={styles.workspace}>
        <AdminTopbar title={section.title} placeholder={section.search} searchQuery={searchQuery} onSearchChange={onSearchChange} isDemo={isDemo} />
        <main className={styles.content}>
          {activeTab !== "overview" && (
            <header className={styles.sectionHeading}>
              <span className={styles.sectionIcon}><SectionIcon size={23} aria-hidden="true" /></span>
              <h1>{section.title}</h1>
            </header>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
