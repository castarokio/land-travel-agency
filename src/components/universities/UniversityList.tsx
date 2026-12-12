"use client";

import { useState } from "react";
import { UniversityCard } from "@/components/ui/UniversityCard";
import { EmptyState } from "@/components/ui/EmptyState";
import type { University } from "@/types";
import styles from "./UniversityList.module.css";

const categories = [
  { label: "Tech et informatique", match: /informatique|logiciel|intelligence|computing/i },
  { label: "Management et finance", match: /business|mba|finance|commerce|management/i },
  { label: "Santé et médecine", match: /médecine|santé|neuroscience/i },
  { label: "Droit et politique", match: /droit|sciences pol/i },
  { label: "Ingénierie", match: /génie|ingénierie|engineering/i },
];

function programCategory(program: string) {
  return categories.find(({ match }) => match.test(program))?.label ?? "Sciences et arts";
}

function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
}

export function UniversityList({ universities }: { universities: University[] }) {
  const [search, setSearch] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedProgram, setSelectedProgram] = useState("");
  const countries = [...new Set(universities.map(({ country }) => country))].sort((a, b) => a.localeCompare(b, "fr"));
  const programs = [...new Set(universities.flatMap(({ programs }) => programs.map(programCategory)))].sort((a, b) => a.localeCompare(b, "fr"));
  const countryFilter = countries.includes(selectedCountry) ? selectedCountry : "";
  const programFilter = programs.includes(selectedProgram) ? selectedProgram : "";
  const searchTerm = normalizeSearch(search);
  const results = universities.filter((university) =>
    normalizeSearch(university.name + " " + university.city).includes(searchTerm) &&
    (!countryFilter || countryFilter === university.country) &&
    (!programFilter || university.programs.some((program) => programCategory(program) === programFilter)),
  );

  return (
    <div>
      <div className={styles.filters} role="group" aria-label="Filtres de l’annuaire">
        <label>
          Université ou ville
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Ex. Montréal" />
        </label>
        <label>
          Pays
          <select value={countryFilter} onChange={(event) => setSelectedCountry(event.target.value)}>
            <option value="">Tous les pays</option>
            {countries.map((country) => <option value={country} key={country}>{country}</option>)}
          </select>
        </label>
        <label>
          Spécialité
          <select value={programFilter} onChange={(event) => setSelectedProgram(event.target.value)}>
            <option value="">Toutes les spécialités</option>
            {programs.map((program) => <option value={program} key={program}>{program}</option>)}
          </select>
        </label>
      </div>

      <p className={styles.count} role="status">
        {results.length} {results.length === 1 ? "établissement" : "établissements"}
      </p>

      {results.length > 0 ? (
        <div className={styles.results}>
          {results.map((university) => <UniversityCard key={university.id} university={university} />)}
        </div>
      ) : (
        <EmptyState title="Aucun établissement trouvé" description="Essayez un autre nom, pays ou domaine d’études."
          actionLabel="Réinitialiser les filtres" onAction={() => {
            setSearch("");
            setSelectedCountry("");
            setSelectedProgram("");
          }} />
      )}
    </div>
  );
}
