"use client";

import { CatalogHero, CatalogOffer } from "./Catalog";
import { useRef, useState } from "react";
import { Award, Check, Plane, Send, ShieldCheck } from "lucide-react";
import { MotionPageShell } from "@/components/ui/MotionPageShell";
import { useInquiryForm, tourismInquirySchema, TourismInquiryFields } from "@/components/inquiry/useInquiryForm";
import { createWhatsappLink } from "@/lib/whatsapp";
import { asset } from "@/lib/site-data";
import type { Package } from "@/types";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { submitOfferInquiry } from "@/lib/offers/inquiry-client";
import styles from "@/app/tourism/TourismPage.module.css";

export default function InternationalTourismPageClient({ intlPackages, copy, agency }: { intlPackages: Package[]; copy: { title: string; description: string }; agency: { name: string; whatsapp: string } }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const bookableOffers = intlPackages.filter((offer) => offer.acceptingInquiries !== false);
  const [selectedPkg, setSelectedPkg] = useState(bookableOffers[0]?.id ?? "");
  const offerInput = useRef<HTMLSelectElement>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting }, setSubmitted, submitted, getValues, reset } = useInquiryForm(
    tourismInquirySchema,
    {
      defaultValues: {
        name: "",
        email: "",
        phone: "",
        travelers: "1",
        date: "",
        notes: ""
      }
    }
  );

  const [submitError, setSubmitError] = useState("");

  const onSubmit = async (data: TourismInquiryFields) => {
    const activePkgObj = bookableOffers.find((p) => p.id === selectedPkg) || bookableOffers[0];
    if (!activePkgObj) return;
    
    setSubmitError("");
    const error = await submitOfferInquiry(activePkgObj.id, data, data.date, data.travelers);
    if (error) {
      setSubmitError(error);
      return;
    }

    let message = `Bonjour ${agency.name}, je souhaite me renseigner sur le voyage organisé international :\n`;
    message += `• Destination : ${activePkgObj.title}\n`;
    message += `• Nom Complet : ${data.name}\n`;
    message += `• E-mail : ${data.email}\n`;
    message += `• Téléphone : ${data.phone}\n`;
    message += `• Voyageurs : ${data.travelers === "1" ? "1 Personne" : data.travelers === "2" ? "2 Personnes" : data.travelers === "3-5" ? "Famille (3-5 pers.)" : "Groupe (6+ pers.)"}\n`;
    message += `• Date de départ estimée : ${data.date}\n`;
    if (data.notes) {
      message += `• Précisions : ${data.notes}\n`;
    }

    const whatsappUrl = createWhatsappLink(message, agency.whatsapp);
    if (agency.whatsapp) window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setSubmitted(true);
  };

  const categories = [
    { value: "All", label: "Toutes les destinations" },
    { value: "Europe", label: "Europe" },
    { value: "Asia", label: "Asie" },
    { value: "Tropical", label: "Tropical" },
    { value: "Adventure", label: "Aventure" },
  ];
  for (const category of new Set(intlPackages.map((offer) => offer.category))) {
    if (!categories.some(({ value }) => value === category)) categories.push({ value: category, label: category });
  }

  const filteredPackages = activeCategory === "All" 
    ? intlPackages 
    : intlPackages.filter(p => p.category === activeCategory);

  const handleSelectPkg = (pkgId: string) => {
    setSelectedPkg(pkgId);
    offerInput.current?.focus({ preventScroll: true });
    const formSection = document.getElementById("intl-inquiry-section");
    if (formSection) {
      formSection.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  };

  const activePkgObj = bookableOffers.find((p) => p.id === selectedPkg) || bookableOffers[0];

  return (
    <MotionPageShell className={styles.catalog + " " + styles.internationalCatalog}>
      <CatalogHero
        title={copy.title || "Séjours à l’étranger"}
        description={copy.description || "Des lagons des Maldives aux temples du Japon, comparez nos séjours organisés et leurs prestations."}
        image={asset("intl-maldives-resort.webp")}
        imageAlt="Villas sur pilotis au-dessus d’un lagon des Maldives"
        action="Voir les séjours"
        offersId="sejours-internationaux"
        quoteId="intl-inquiry-section"
      />

      <section className={styles.catalogSection} id="sejours-internationaux" aria-labelledby="international-offers-title">
        <div className={styles.shell}>
          <header className={styles.catalogHeading}>
            <h2 id="international-offers-title">Trouver un séjour</h2>
            <p>Filtrez les offres puis comparez les tarifs, les durées et le détail des prestations.</p>
          </header>
          <div className={styles.catalogFilters} role="group" aria-label="Filtrer les séjours">
            {categories.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={activeCategory === value}
                aria-controls="catalog-results" onClick={() => setActiveCategory(value)}>
                {label}
              </button>
            ))}
          </div>
          <p className={styles.catalogCount} role="status">
            {filteredPackages.length} {filteredPackages.length === 1 ? "séjour" : "séjours"}
          </p>
          <div className={styles.catalogGrid} id="catalog-results">
            {!filteredPackages.length && <p>Aucun séjour ne correspond à la sélection.</p>}
            {filteredPackages.map((pkg) => (
              <CatalogOffer
                key={pkg.id}
                offer={pkg}
                category={categories.find(({ value }) => value === pkg.category)?.label}
                quoteId="intl-inquiry-section"
                onSelect={() => handleSelectPkg(pkg.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Inquiry Form Section */}
      <section className={styles.catalogInquiry} id="intl-inquiry-section">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Col - Benefits */}
            <div className="lg:col-span-5 flex flex-col">
              <span className="text-xs uppercase font-extrabold tracking-widest text-primary mb-3">
                Devis sans engagement
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-text mb-6">
                Réservez vos vols & hôtels
              </h2>
              <p className="text-muted leading-relaxed mb-8">
                Notre équipe de conseillers s&apos;occupe de l&apos;intégralité de vos démarches : réservation des billets, hébergements haut de gamme, transferts aéroport et assistance visa touristique si requise.
              </p>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Plane size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-text mb-1">Partenariats Aériens VIP</h4>
                    <p className="text-sm text-muted">Accords de tarifs négociés avec les plus grandes compagnies aériennes régulières.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-text mb-1">Voyage 100% Assuré</h4>
                    <p className="text-sm text-muted">Possibilité d&apos;inclure une assurance multirisque annulation et rapatriement de premier plan.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Award size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-text mb-1">Hôtels Sélectionnés</h4>
                    <p className="text-sm text-muted">Établissements 4 et 5 étoiles audités régulièrement pour garantir la meilleure literie et hygiène.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col - Form */}
            <div className="lg:col-span-7">
              <Card glassmorphic className="p-6 md:p-8 border border-border shadow-premium/5 bg-white rounded-3xl" hoverable={false}>
                {!activePkgObj ? (
                <p role="status">Aucun séjour ne correspond à la sélection.</p>
              ) : !submitted ? (
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col">
                        <label htmlFor="name" className="text-xs uppercase font-extrabold tracking-wider text-muted mb-2">
                          Nom Complet *
                        </label>
                        <input 
                          type="text" 
                          id="name" 
                          {...register("name")}
                          placeholder="Alice Martin"
                          className={`w-full px-4 py-3 rounded-xl border border-border bg-cream/5 text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${errors.name ? "error" : ""}`}
                        />
                        {errors.name && (
                          <span className="error-message">{errors.name.message}</span>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <label htmlFor="email" className="text-xs uppercase font-extrabold tracking-wider text-muted mb-2">
                          Adresse E-mail *
                        </label>
                        <input 
                          type="email" 
                          id="email" 
                          {...register("email")}
                          placeholder="alice.martin@example.com"
                          className={`w-full px-4 py-3 rounded-xl border border-border bg-cream/5 text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${errors.email ? "error" : ""}`}
                        />
                        {errors.email && (
                          <span className="error-message">{errors.email.message}</span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col">
                        <label htmlFor="phone" className="text-xs uppercase font-extrabold tracking-wider text-muted mb-2">
                          Téléphone *
                        </label>
                        <input 
                          type="tel" 
                          id="phone" 
                          {...register("phone")}
                          placeholder="+33 7 98 76 54 32"
                          className={`w-full px-4 py-3 rounded-xl border border-border bg-cream/5 text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${errors.phone ? "error" : ""}`}
                        />
                        {errors.phone && (
                          <span className="error-message">{errors.phone.message}</span>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <label htmlFor="pkg" className="text-xs uppercase font-extrabold tracking-wider text-muted mb-2">
                          Destination souhaitée
                        </label>
                        <select 
                          id="pkg"
                          ref={offerInput}
                          value={selectedPkg}
                          onChange={(e) => setSelectedPkg(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors cursor-pointer"
                        >
                          {bookableOffers.map((p) => (
                            <option key={p.id} value={p.id}>{p.title}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col">
                        <label htmlFor="travelers" className="text-xs uppercase font-extrabold tracking-wider text-muted mb-2">
                          Nombre de voyageurs
                        </label>
                        <select 
                          id="travelers"
                          {...register("travelers")}
                          className={`w-full px-4 py-3 rounded-xl border border-border bg-white text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors cursor-pointer ${errors.travelers ? "error" : ""}`}
                        >
                          <option value="1">1 Personne</option>
                          <option value="2">2 Personnes (Couple)</option>
                          <option value="3-5">Famille (3-5 pers.)</option>
                          <option value="6+">Groupe (6+ pers.)</option>
                        </select>
                        {errors.travelers && (
                          <span className="error-message">{errors.travelers.message}</span>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <label htmlFor="date" className="text-xs uppercase font-extrabold tracking-wider text-muted mb-2">
                          Date estimée de départ
                        </label>
                        <input 
                          type="date" 
                          id="date" 
                          {...register("date")}
                          className={`w-full px-4 py-3 rounded-xl border border-border bg-cream/5 text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors cursor-pointer ${errors.date ? "error" : ""}`}
                        />
                        {errors.date && (
                          <span className="error-message">{errors.date.message}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col">
                      <label htmlFor="notes" className="text-xs uppercase font-extrabold tracking-wider text-muted mb-2">
                        Précisions supplémentaires (Hôtel de préférence, classe affaire, escales...)
                      </label>
                      <textarea 
                        id="notes" 
                        rows={3} 
                        {...register("notes")}
                        placeholder="Ex: lit double requis, hôtel vue mer ou centre-ville, préférence de vol direct..."
                        className={`w-full px-4 py-3 rounded-xl border border-border bg-cream/5 text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${errors.notes ? "error" : ""}`}
                      />
                      {errors.notes && (
                        <span className="error-message">{errors.notes.message}</span>
                      )}
                    </div>

                    <Button type="submit" disabled={isSubmitting} variant="primary" className="w-full shadow-lg">
                      <Send size={16} className="mr-2" /> Envoyer ma demande de voyage
                    </Button>
                    {submitError && <p role="alert" className="text-sm text-red-800">{submitError}</p>}
                  </form>
                ) : (
                  <div className="text-center py-8 flex flex-col items-center">
                    <div className="w-16 h-16 bg-primary/10 text-primary flex items-center justify-center rounded-full mb-4">
                      <Check size={28} />
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold text-text mb-2">Demande Enregistrée !</h3>
                    <p className="text-sm md:text-base text-muted mb-6">
                      Merci <strong>{getValues("name")}</strong>. Votre dossier pour le package international <strong>&quot;{activePkgObj.title}&quot;</strong> a été transmis à notre service de réservation.
                    </p>
                    <div className="bg-cream/10 border border-dashed border-border rounded-2xl p-6 w-full text-left text-sm mb-6 space-y-2 text-text">
                      <div><strong>Package :</strong> {activePkgObj.title} ({activePkgObj.duration})</div>
                      <div><strong>Voyageurs :</strong> {getValues("travelers") === "2" ? "2 personnes (Couple)" : getValues("travelers") === "1" ? "1 voyageur" : getValues("travelers")}</div>
                      {getValues("date") && <div><strong>Date :</strong> {getValues("date")}</div>}
                      <div><strong>Traitement :</strong> Un expert en vols internationaux étudie votre demande pour vous proposer le meilleur tarif et le meilleur itinéraire. Réponse sous 24h.</div>
                    </div>
                    <Button variant="outline" size="md" onClick={() => {
                      reset();
                      setSubmitted(false);
                    }}>
                      Calculer un autre tarif
                    </Button>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </Container>
      </section>
    </MotionPageShell>
  );
}
