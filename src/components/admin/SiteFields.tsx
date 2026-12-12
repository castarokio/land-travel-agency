"use client";

import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { useState, type ReactNode } from "react";
import styles from "./workspace.module.css";

export function Field({ label, value, onChange, rows, type = "text", hint, maxLength }: {
  label: string; value: string; onChange: (value: string) => void; rows?: number;
  type?: string; hint?: string; maxLength?: number;
}) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {rows ? <textarea rows={rows} value={value} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} />
        : <input type={type} value={value} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} />}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function ImageField({ label, value, onChange, uploadPhoto, onPending, uploadOnly }: {
  label: string; value: string; onChange: (value: string) => void;
  uploadPhoto: (file: File) => Promise<string | null>; onPending?: (pending: boolean) => void; uploadOnly?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    onPending?.(true);
    setError("");
    try {
      const url = await uploadPhoto(file);
      if (url) onChange(url);
      else setError("L’image n’a pas pu être importée.");
    } finally {
      setUploading(false);
      onPending?.(false);
    }
  }
  return (
    <div className={styles.imageField}>
      {!uploadOnly && <Field label={label} value={value} onChange={onChange} maxLength={1000} />}
      <label className={styles.uploadLabel}>
        <Upload size={16} aria-hidden="true" /> {uploading ? "Import en cours…" : "Importer une image"}
        <input type="file" aria-label={label + " depuis l’ordinateur"} accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(e) => void upload(e.target.files?.[0])} />
      </label>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </div>
  );
}

export function MoveButtons({ name, index, count, onMove, onRemove }: {
  name: string; index: number; count: number; onMove: (offset: number) => void; onRemove?: () => void;
}) {
  return <div className={styles.tools}>
    <button type="button" disabled={index === 0} onClick={() => onMove(-1)} aria-label={"Monter " + name}><ArrowUp size={16} aria-hidden="true" /></button>
    <button type="button" disabled={index === count - 1} onClick={() => onMove(1)} aria-label={"Descendre " + name}><ArrowDown size={16} aria-hidden="true" /></button>
    {onRemove && <button type="button" onClick={onRemove} aria-label={"Retirer " + name}><Trash2 size={16} aria-hidden="true" /></button>}
  </div>;
}

export function moved<T>(items: T[], index: number, offset: number) {
  const destination = index + offset;
  if (destination < 0 || destination >= items.length) return items;
  const ordered = [...items];
  [ordered[index], ordered[destination]] = [ordered[destination], ordered[index]];
  return ordered;
}

export function EntryList<T>({ label, items, onChange, create, render, max, getKey }: {
  label: string; items: T[]; onChange: (value: T[]) => void; create: () => T;
  render: (value: T, set: (next: T) => void, index: number) => ReactNode; max: number; getKey?: (value: T) => string;
}) {
  return <div className={styles.entries}>
    {items.map((item, index) => (
      <fieldset className={styles.entry} key={getKey ? getKey(item) : index}>
        <legend>{label} {index + 1}</legend>
        <MoveButtons name={label.toLowerCase() + " " + (index + 1)} index={index} count={items.length}
          onMove={(direction) => onChange(moved(items, index, direction))}
          onRemove={() => onChange(items.filter((_, i) => i !== index))} />
        {render(item, (next) => onChange(items.map((current, i) => i === index ? next : current)), index)}
      </fieldset>
    ))}
    <button type="button" className={styles.secondary} disabled={items.length >= max}
      onClick={() => onChange([...items, create()])}><Plus size={17} aria-hidden="true" /> {"Ajouter " + label.toLowerCase()}</button>
  </div>;
}
