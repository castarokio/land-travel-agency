"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Award, BookOpen, Check, Clock3, Send, ShieldCheck } from "lucide-react";
import styles from "./OmraPage.module.css";
import { useInquiryForm, omraInquirySchema, OmraInquiryFields } from "@/components/inquiry/useInquiryForm";
import { createWhatsappLink } from "@/lib/whatsapp";
import { asset } from "@/lib/site-data";
import type { OmraPackage } from "@/types";
import { Button } from "@/components/ui/Button";
import { submitOfferInquiry } from "@/lib/offers/inquiry-client";

export default function OmraPageClient({ omraPackages, copy, agency }: { omraPackages: OmraPackage[]; copy: { title: string; description: string }; agency: { name: string; whatsapp: string } }) {
  const bookableOffers = omraPackages.filter((offer) => offer.acceptingInquiries !== false);
  const [selectedFormula, setSelectedFormula] = useState(bookableOffers[0]?.id ?? "");
  const formulaInput = useRef<HTMLSelectElement>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting }, setSubmitted, submitted, getValues, reset } = useInquiryForm(
    omraInquirySchema,
    {
      defaultValues: {
        name: "",
        email: "",
        phone: "",
        pilgrims: "1",
        departureMonth: "",
        notes: ""
      }
    }
  );

  const [submitError, setSubmitError] = useState("");

  const onSubmit = async (data: OmraInquiryFields) => {
    const activeFormulaObj = bookableOffers.find((p) => p.id === selectedFormula) || bookableOffers[0];
    if (!activeFormulaObj) return;

    setSubmitError("");
    const error = await submitOfferInquiry(activeFormulaObj.id, data, data.departureMonth, data.pilgrims);
    if (error) {
      setSubmitError(error);
      return;
    }

    let message = `Bonjour ${agency.name}, je souhaite réserver ma place pour l'Omra :\n`;
    message += `• Formule : ${activeFormulaObj.name}\n`;
    message += `• Nom Complet : ${data.name}\n`;
    message += `• E-mail : ${data.email}\n`;
    message += `• Téléphone : ${data.phone}\n`;
    message += `• Participants : ${data.pilgrims === "1" ? "1 Personne" : data.pilgrims === "2" ? "2 Personnes" : data.pilgrims === "3-4" ? "Chambre Famille (3-4 pers.)" : "Groupe / Plus de 5"}\n`;
    message += `• Départ souhaité : ${data.departureMonth}\n`;
    if (data.notes) {
      message += `• Remarques : ${data.notes}\n`;
    }

    const whatsappUrl = createWhatsappLink(message, agency.whatsapp);
    if (agency.whatsapp) window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setSubmitted(true);
  };

  const ziyaratSites = [
    {
      name: "Mont Uhud",
      image: asset("omra-ziyarat-uhud.webp"),
      description: "Le site historique de la bataille de Uhud, lieu de recueillement et d'histoire spirituelle près de Madinah."
    },
    {
      name: "Grotte de Hira",
      image: asset("omra-ziyarat-hira.webp"),
      description: "Située sur le mont Jabal al-Noor à Makkah, le lieu de la première révélation coranique à notre Prophète (SWS)."
    },
    {
      name: "Mosquée de Quba",
      image: asset("omra-quba-mosque.webp"),
      description: "La toute première mosquée de l'Islam construite par le Prophète (SWS) à son arrivée à Madinah."
    },
    {
      name: "Masjid an-Nabawi",
      image: asset("omra-masjid-nabawi.webp"),
      description: "La mosquée sacrée du Prophète (SWS) à Madinah, abritant sa sainte tombe et le Rawdah béni."
    }
  ];

  const handleSelectFormula = (formulaId: string) => {
    setSelectedFormula(formulaId);
    formulaInput.current?.focus({ preventScroll: true });
    const formSection = document.getElementById("omra-inquiry-section");
    if (formSection) {
      formSection.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  };

  const activeFormulaObj = bookableOffers.find((p) => p.id === selectedFormula) || bookableOffers[0];

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="omra-title">
        <div className={styles.heroCopy}>
          <p className={styles.heroLabel}>La Mecque et Médine</p>
          <h1 id="omra-title">{copy.title || "Préparez votre Omra"}</h1>
          <p>{copy.description || "Comparez nos formules et préparez votre pèlerinage avec un conseiller, de l’organisation du séjour à l’accompagnement sur place."}</p>
          <div className={styles.actions}>
            <a className={styles.heroButton} href="#omra-formules">Comparer les formules <ArrowDown size={18} aria-hidden="true" /></a>
            <a className={styles.heroLink} href="#omra-inquiry-section">Demander un devis <ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
        </div>
        <div className={styles.heroPhoto}>
          <Image src={asset("omra-kaaba-cover.webp")} alt="La Kaaba entourée de pèlerins dans la Grande Mosquée de La Mecque"
            fill priority sizes="(max-width: 820px) 100vw, 54vw" />
        </div>
      </section>

      <section className={styles.section} id="omra-formules" aria-labelledby="omra-formules-title">
        <div className={styles.shell}>
          <header className={styles.heading}>
            <h2 id="omra-formules-title">Choisissez votre formule</h2>
            <p>Comparez le budget, les hébergements et les services inclus pour chaque formule.</p>
          </header>
          <div className={styles.packages}>
            {!omraPackages.length && <p>Aucune formule n’est actuellement publiée.</p>}
            {omraPackages.map((pkg) => (
              <article id={"offre-" + pkg.id} className={styles.package} key={pkg.id}>
                <div className={styles.packagePhoto}>
                  <Image src={pkg.image} unoptimized={pkg.image.startsWith("http")} alt="" fill sizes="(max-width: 620px) 92vw, (max-width: 1040px) 46vw, 31vw" />
                </div>
                <div className={styles.packageCopy}>
                  <h3>{pkg.name}</h3>
                  {pkg.description && <p>{pkg.description}</p>}
                  <p className={styles.duration}><Clock3 size={17} aria-hidden="true" /> {pkg.duration}</p>
                  <div className={styles.price}>
                    <span>Budget indicatif</span>
                    <strong>{pkg.priceRange}</strong>
                  </div>

                  <dl className={styles.hotels}>
                    <div>
                      <dt>La Mecque</dt>
                      <dd>{pkg.hotelMakkah}</dd>
                    </div>
                    <div>
                      <dt>Médine</dt>
                      <dd>{pkg.hotelMadinah}</dd>
                    </div>
                  </dl>
                  <ul className={styles.features}>
                    {pkg.features.map((feature) => (
                      <li key={feature}><Check size={17} aria-hidden="true" /> <span>{feature}</span></li>
                    ))}
                  </ul>
                  {pkg.acceptingInquiries !== false ? <button type="button" className={styles.formulaButton}
                    aria-label={"Sélectionner " + pkg.name} aria-controls="omra-request-form"
                    onClick={() => handleSelectFormula(pkg.id)}>
                    Sélectionner cette formule <ArrowUpRight size={17} aria-hidden="true" />
                  </button> : <p>Demandes fermées</p>}
                  <a href={"/offers/" + encodeURIComponent(pkg.id)}>Fiche de l’offre</a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.visits} aria-labelledby="omra-visits-title">
        <div className={styles.shell}>
          <header className={styles.heading}>
            <h2 id="omra-visits-title">Visites historiques et spirituelles</h2>
            <p>Découvrez les lieux au programme des visites guidées, selon la formule choisie.</p>
          </header>
          <div className={styles.visitGrid}>
            {ziyaratSites.map((site) => (
              <article className={styles.visit} key={site.name}>
                <div className={styles.visitPhoto}>
                  <Image src={site.image} alt="" fill sizes="(max-width: 620px) 92vw, (max-width: 1040px) 46vw, 23vw" />
                </div>
                <div className={styles.visitCopy}>
                  <h3>{site.name}</h3>
                  <p>{site.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.inquiry} id="omra-inquiry-section" aria-labelledby="omra-inquiry-title">
        <div className={styles.shell}>
          <div className={styles.inquiryLayout}>
            <div className={styles.inquiryIntro}>
              <header className={styles.heading}>
                <h2 id="omra-inquiry-title">Demandez votre devis</h2>
                <p>Indiquez votre formule, le nombre de pèlerins et le départ souhaité pour préparer votre demande.</p>
              </header>
              <ul className={styles.benefits}>
                <li><ShieldCheck aria-hidden="true" /> <div><strong>Assistance visa Omra</strong><p>Aide à la préparation des documents et au suivi de la demande.</p></div></li>
                <li><BookOpen aria-hidden="true" /> <div><strong>Préparation avant le départ</strong><p>Séance sur les rites, conseils pratiques et guide écrit.</p></div></li>
                <li><Award aria-hidden="true" /> <div><strong>Accompagnement sur place</strong><p>Une équipe d’encadrement et un guide spirituel pendant le séjour.</p></div></li>
              </ul>
            </div>

            <div className={styles.formPanel} id="omra-request-form">
              {!activeFormulaObj ? (
                <p role="status">Aucune formule n’est actuellement publiée.</p>
              ) : !submitted ? (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="name" className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-2">Nom Complet *</label>
                      <input
                        type="text"
                        id="name"
                        {...register("name")}
                        placeholder="Youssef Alami"
                        className={`w-full px-4 py-3 rounded-xl border border-border bg-slate-50/50 text-text focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors ${errors.name ? "error" : ""}`}
                      />
                      {errors.name && (
                        <span className="error-message">{errors.name.message}</span>
                      )}
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-2">Adresse E-mail *</label>
                      <input
                        type="email"
                        id="email"
                        {...register("email")}
                        placeholder="youssef.alami@example.com"
                        className={`w-full px-4 py-3 rounded-xl border border-border bg-slate-50/50 text-text focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors ${errors.email ? "error" : ""}`}
                      />
                      {errors.email && (
                        <span className="error-message">{errors.email.message}</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="phone" className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-2">Téléphone *</label>
                      <input
                        type="tel"
                        id="phone"
                        {...register("phone")}
                        placeholder="+33 6 99 88 77 66"
                        className={`w-full px-4 py-3 rounded-xl border border-border bg-slate-50/50 text-text focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors ${errors.phone ? "error" : ""}`}
                      />
                      {errors.phone && (
                        <span className="error-message">{errors.phone.message}</span>
                      )}
                    </div>
                    <div>
                      <label htmlFor="formula" className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-2">Formule choisie</label>
                      <select
                        id="formula"
                        ref={formulaInput}
                        value={selectedFormula}
                        onChange={(e) => setSelectedFormula(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-slate-50/50 text-text focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      >
                        {bookableOffers.map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="pilgrims" className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-2">Nombre de pèlerins</label>
                      <select
                        id="pilgrims"
                        {...register("pilgrims")}
                        className={`w-full px-4 py-3 rounded-xl border border-border bg-slate-50/50 text-text focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors ${errors.pilgrims ? "error" : ""}`}
                      >
                        <option value="1">1 Personne</option>
                        <option value="2">2 Personnes (Chambre Double)</option>
                        <option value="3-4">Chambre Famille (3-4 pers.)</option>
                        <option value="5+">Groupe / Plus de 5</option>
                      </select>
                      {errors.pilgrims && (
                        <span className="error-message">{errors.pilgrims.message}</span>
                      )}
                    </div>
                    <div>
                      <label htmlFor="month" className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-2">Mois de départ visé</label>
                      <select
                        id="month"
                        {...register("departureMonth")}
                        className={`w-full px-4 py-3 rounded-xl border border-border bg-slate-50/50 text-text focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors ${errors.departureMonth ? "error" : ""}`}
                      >
                        <option value="" disabled>Choisir un départ</option>
                        <option value="Décembre 2026">Décembre 2026</option>
                        <option value="Février 2027">Février 2027</option>
                        <option value="Ramadan 2027">Mois de Ramadan 2027 (Omra Ramadan)</option>
                      </select>
                      {errors.departureMonth && (
                        <span className="error-message">{errors.departureMonth.message}</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="notes" className="block text-xs font-extrabold uppercase tracking-wider text-muted mb-2">Remarques, demandes spéciales ou besoins d&apos;assistance médicale</label>
                    <textarea
                      id="notes"
                      rows={3}
                      {...register("notes")}
                      placeholder="Ex: besoin d'un fauteuil roulant, départ depuis une autre ville..."
                      className={`w-full px-4 py-3 rounded-xl border border-border bg-slate-50/50 text-text focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors resize-none ${errors.notes ? "error" : ""}`}
                    />
                    {errors.notes && (
                      <span className="error-message">{errors.notes.message}</span>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" /> Envoyer ma demande d&apos;inscription
                  </Button>
                  {submitError && <p role="alert" className="text-sm text-red-800">{submitError}</p>}
                  </form>
              ) : (
                <div className="text-center py-6 flex flex-col items-center">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center rounded-full mb-4 animate-[scale-up_180ms_cubic-bezier(0.175,0.885,0.32,1.275)]">
                    <Check className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-text mb-2">Demande Enregistrée !</h3>
                  <p className="text-sm text-muted mb-6 max-w-md">
                    Chaleureux remerciements <strong>{getValues("name")}</strong>. Votre pré-inscription pour la <strong>{activeFormulaObj.name}</strong> a bien été enregistrée pour <strong>{getValues("departureMonth")}</strong>.
                  </p>
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 w-full text-sm text-left mb-6 space-y-2.5">
                    <div><strong>Formule :</strong> <span className="text-muted">{activeFormulaObj.name}</span></div>
                    <div><strong>Participants :</strong> <span className="text-muted">{getValues("pilgrims") === "1" ? "1 Pèlerin" : getValues("pilgrims") === "2" ? "2 Pèlerins" : getValues("pilgrims")}</span></div>
                    <div><strong>Départ souhaité :</strong> <span className="text-muted">{getValues("departureMonth")}</span></div>
                    <hr className="border-slate-200 my-2" />
                    <div className="text-xs text-muted leading-relaxed">
                      <strong>Prochaine étape :</strong> Un conseiller spécialiste du pèlerinage va étudier votre dossier. Vous recevrez les devis et la liste des documents requis par email ({getValues("email")}) sous 24h.
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => {
                      reset();
                      setSubmitted(false);
                    }}
                    className="!border-emerald-600 !text-emerald-700 hover:!bg-emerald-50 bg-transparent"
                  >
                    Faire une autre pré-inscription
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
