/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Compass, LockKeyhole, GraduationCap, Heart, Loader2, Mail, ShieldCheck, User } from "lucide-react";
import styles from "./login.module.css";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "login" | "signup";
type ServiceId = "study" | "tourism" | "omra";

const services: Array<{ id: ServiceId; label: string; icon: typeof GraduationCap }> = [
  { id: "study", label: "Études", icon: GraduationCap },
  { id: "tourism", label: "Tourisme", icon: Compass },
  { id: "omra", label: "Omra", icon: Heart },
];

export function AuthPage({ initialMode = "login", admin = false }: { initialMode?: AuthMode; admin?: boolean }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState(admin ? "" : "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [selectedService, setSelectedService] = useState<ServiceId>("study");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const isSignup = !admin && mode === "signup";
  const loadingMessages = isSignup
    ? [
        "Création du compte…",
        "Préparation de votre espace…",
        "Préparation de votre dossier…",
        "Votre espace est prêt.",
      ]
    : admin
    ? [
        "Vérification des identifiants…",
        "Ouverture de la session…",
        "Chargement de l’administration…",
        "Espace administrateur prêt.",
      ]
    : [
        "Connexion en cours…",
        "Vérification de votre profil…",
        "Ouverture de votre espace…",
        "Bienvenue.",
      ];

  const handleModeChange = (nextMode: AuthMode) => {
    if (admin) return;
    setMode(nextMode);
    setIsLoading(false);
    setLoadingStep(0);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email || !password || (isSignup && (!name || !selectedService))) {
      return;
    }

    setIsLoading(true);
    const supabase = createClient();

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              fullName: name,
              role: "client",
              selectedService,
            },
          },
        });

        if (error) {
          setErrorMsg(error.message);
          setIsLoading(false);
          return;
        }

        // If email confirmation is enabled, session will be null
        if (data.user && !data.session) {
          setIsLoading(false);
          setSuccessMsg("Inscription réussie ! Veuillez vérifier vos e-mails pour valider votre compte.");
          return;
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setErrorMsg(error.message);
          setIsLoading(false);
          return;
        }

        if (admin) {
          // Check role to prevent client login to admin dashboard
          const { data: profile, error: roleError } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", data.user?.id)
            .single();

          if (roleError || !profile || (profile.role !== "admin" && profile.role !== "advisor")) {
            await supabase.auth.signOut();
            setErrorMsg("Accès refusé : vous ne disposez pas des droits d'administrateur.");
            setIsLoading(false);
            return;
          }
        }
      }

      const params = new URLSearchParams(window.location.search);
      const requestedPage = params.get("redirectTo");
      const destination = admin || (!isSignup && requestedPage === "/admin") ? "/admin" : "/portal";
      const section = destination === "/admin" ? params.get("section") : null;
      const nextPage = section ? destination + "?" + new URLSearchParams({ section }) : destination;

      // Show progress before navigating.
      const interval = window.setInterval(() => {
        setLoadingStep((step) => {
          if (step >= 3) {
            window.clearInterval(interval);
            window.setTimeout(() => window.location.replace(nextPage), 350);
            return step;
          }
          return step + 1;
        });
      }, 450);

    } catch (e: any) {
      setErrorMsg("Une erreur s'est produite lors de l'authentification.");
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <Link className={styles.backHome} href="/" aria-label="Retour à l’accueil">
        <ArrowLeft size={20} />
        <span>Accueil</span>
      </Link>
      <section className={styles.frame} aria-label="Authentification Land Travel">
        <div className={styles.formPanel}>
          <div className={styles.formInner}>
            <Link className={styles.brand} href="/" aria-label="Accueil Land Travel">
              <span className={styles.brandMark}>
                <Image src="/assets/landtravel-logo.png" alt="" width={1254} height={1254} priority />
              </span>
              <span>Land Travel</span>
            </Link>

            <div className={styles.heading}>
              <h1>{admin ? "Espace administrateur" : isSignup ? "Créer un compte" : "Se connecter"}</h1>
              <p>
                {admin
                  ? "Saisissez vos identifiants administrateur."
                  : isSignup
                    ? "Créez votre compte pour accéder à votre espace client."
                    : "Accédez à votre espace client Land Travel."}
              </p>
            </div>

            {admin ? (
              <div className={styles.segmented} aria-label="Mode administrateur">
                <button className={styles.segmentActive} type="button" aria-pressed="true">
                  <ShieldCheck size={16} aria-hidden="true" />
                  Accès administrateur
                </button>
              </div>
            ) : (
              <div className={styles.segmented} aria-label="Mode d’authentification">
                <button
                  className={!isSignup ? styles.segmentActive : ""}
                  type="button"
                  onClick={() => handleModeChange("login")}
                  aria-pressed={!isSignup}
                >
                  Connexion
                </button>
                <button
                  className={isSignup ? styles.segmentActive : ""}
                  type="button"
                  onClick={() => handleModeChange("signup")}
                  aria-pressed={isSignup}
                >
                  Inscription
                </button>
              </div>
            )}

            {/* Error Message Box */}
            {errorMsg && (
              <div style={{
                color: "#9a2025",
                backgroundColor: "rgba(239, 68, 68, 0.08)",
                border: "1px solid rgba(239, 68, 68, 0.16)",
                borderRadius: "12px",
                padding: "14px",
                fontSize: "14px",
                fontWeight: "600",
                marginBottom: "20px",
                textAlign: "left"
              }}>
                {errorMsg}
              </div>
            )}

            {/* Success Message Box */}
            {successMsg && (
              <div style={{
                color: "#166343",
                backgroundColor: "rgba(16, 185, 129, 0.08)",
                border: "1px solid rgba(16, 185, 129, 0.16)",
                borderRadius: "12px",
                padding: "14px",
                fontSize: "14px",
                fontWeight: "600",
                marginBottom: "20px",
                textAlign: "left"
              }}>
                {successMsg}
              </div>
            )}

            <AnimatePresence mode="wait">
              {!isLoading ? (
                <motion.form
                  key={mode}
                  className={styles.form}
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  {isSignup ? (
                    <label className={styles.field}>
                      <span className={styles.fieldLabel}>Nom complet</span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Votre nom complet"
                      />
                      <User size={18} aria-hidden="true" />
                    </label>
                  ) : null}

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>{admin ? "E-mail administrateur" : "Email"}</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder={admin ? "Adresse e-mail administrateur" : "Votre adresse e-mail"}
                      autoComplete={admin ? "username" : "email"}
                    />
                    <Mail size={18} aria-hidden="true" />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Mot de passe</span>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={isSignup ? "Choisissez un mot de passe" : "Votre mot de passe"}
                      autoComplete={admin ? "current-password" : isSignup ? "new-password" : "current-password"}
                    />
                    <LockKeyhole size={18} aria-hidden="true" />
                  </label>

                  {isSignup ? (
                    <div className={styles.serviceGrid} aria-label="Choisissez votre projet principal">
                      {services.map((service) => {
                        const Icon = service.icon;
                        const isSelected = selectedService === service.id;

                        return (
                          <button
                            className={`${styles.serviceOption} ${isSelected ? styles.serviceOptionSelected : ""}`}
                            key={service.id}
                            type="button"
                            onClick={() => setSelectedService(service.id)}
                            aria-pressed={isSelected}
                          >
                            <Icon size={22} aria-hidden="true" />
                            <span>{service.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : admin ? (
                    <div className={styles.formMeta}>
                      <span className={styles.remember}>
                        <input type="checkbox" checked readOnly />
                        <span>Session administrateur protégée</span>
                      </span>
                      <Link href="/">Retour au site</Link>
                    </div>
                  ) : (
                    <div className={styles.formMeta}>
                      <label className={styles.remember}>
                        <input
                          type="checkbox"
                          checked={remember}
                          onChange={(event) => setRemember(event.target.checked)}
                        />
                        <span>Rester connecté</span>
                      </label>
                      <Link href="/contact">Aide à la connexion</Link>
                    </div>
                  )}

                  <button className={styles.loginButton} type="submit">
                    {admin ? "Ouvrir l’administration" : isSignup ? "Créer mon compte" : "Me connecter"}
                  </button>

                  <p className={styles.demoNote}>
                    {admin
                      ? "Utilisez les identifiants de votre compte administrateur."
                      : "Selon votre compte, une confirmation par e-mail peut être nécessaire."}
                  </p>
                </motion.form>
              ) : (
                <motion.div
                  key="loading"
                  className={styles.loading}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Loader2 className={styles.spinner} aria-hidden="true" />
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={loadingStep}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                    >
                      {loadingMessages[loadingStep]}
                    </motion.p>
                  </AnimatePresence>
                  <div className={styles.progress} aria-hidden="true">
                    <motion.span
                      initial={{ width: "0%" }}
                      animate={{ width: `${(loadingStep + 1) * 25}%` }}
                      transition={{ duration: 0.35 }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <aside className={styles.visualPanel} aria-label="Présentation de Land Travel">
          <Image src="/assets/login-blue-silk.png" alt="" fill priority sizes="(max-width: 860px) 100vw, 50vw" />
          <div className={styles.notice}>
            <p>
              © 2026 Land Travel. Tous droits réservés.
              <br />
              Votre espace pour les demandes d’études, de tourisme et d’Omra.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
