import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import { studyCountries } from "@/data/studyCountries";
import { routes } from "@/constants/routes";
import styles from "./StudyPage.module.css";

export function StudyCountryGrid() {
  return (
    <section className={styles.destinations} id="study-countries" aria-labelledby="study-destinations-title">
      <div className={styles.shell}>
        <header className={styles.splitHeading}>
          <div>
            <p className={styles.eyebrow}>Destinations</p>
            <h2 id="study-destinations-title">Où souhaitez-vous étudier ?</h2>
            <p>Comparez les frais et les conditions d’admission avant de choisir votre université.</p>
          </div>
          <Link href={routes.programFinder} className={styles.secondary}>
            Trouver mon programme <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </header>

        <div className={styles.countryGrid}>
          {studyCountries.map((country) => {
            return (
              <article key={country.id} className={styles.country}>
                <div className={styles.countryPhoto}>
                  <Image
                    src={country.image}
                    alt=""
                    fill
                    sizes="(max-width: 620px) 92vw, (max-width: 980px) 46vw, 380px"
                  />
                </div>

                <div className={styles.countryBody}>
                  <h3>{country.name}</h3>
                  <p>{country.description}</p>
                  <div className={styles.tuition}>
                    <span>Frais de scolarité estimatifs</span>
                    <strong>{country.averageTuition}</strong>
                    <span>Taux de réussite visa · {country.visaSuccessRate}</span>
                  </div>
                  <h4>Conditions principales</h4>
                  <ul>
                    {country.requirements?.map((requirement) => (
                      <li key={requirement}>
                        <Check size={16} aria-hidden="true" />
                        {requirement}
                      </li>
                    ))}
                  </ul>
                  <Link className={styles.countryLink} href={routes.universities + "/" + country.id}
                    aria-label={"Explorer les universités de la destination " + country.name}>
                    Explorer les universités <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
