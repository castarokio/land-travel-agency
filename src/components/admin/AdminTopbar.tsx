import { ChevronRight, FlaskConical, Search } from "lucide-react";
import styles from "./admin.module.css";

interface TopbarProps {
  title: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  placeholder: string;
  isDemo: boolean;
}

export default function AdminTopbar({ title, searchQuery, onSearchChange, placeholder, isDemo }: TopbarProps) {
  return (
    <header className={styles.topbar}>
      <div className={styles.breadcrumb}>
        <span>Administration</span><ChevronRight size={14} aria-hidden="true" /><strong>{title}</strong>
      </div>
      <div className={styles.topbarTools}>
        {placeholder && <label className={styles.search}>
          <span className={styles.visuallyHidden}>{placeholder}</span>
          <Search size={17} aria-hidden="true" />
          <input type="search" value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Rechercher" title={placeholder} />
        </label>}
        {isDemo && (
          <span className={styles.demoNotice} title="Aperçu local. Les modifications du catalogue sont enregistrées sur cet ordinateur.">
            <FlaskConical size={14} aria-hidden="true" /><span>Mode démonstration</span>
          </span>
        )}
      </div>
    </header>
  );
}
