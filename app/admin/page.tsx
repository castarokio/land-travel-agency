/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";
import WebsiteEditor from "@/components/admin/WebsiteEditor";
import { UniversityWorkspace, type UniversityRow } from "@/components/admin/UniversityWorkspace";

import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  Check,
  X,
  MessageSquare,
  FileText,
  Loader2,
  Calendar,
  AlertCircle
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

// Admin UI Components
import AdminShell from "@/components/admin/AdminShell";
import AdminOverview from "@/components/admin/AdminOverview";
import { adminSections, type AdminTab } from "@/components/admin/AdminSidebar";
import ActivityTable from "@/components/admin/ActivityTable";
import InquiryInbox from "@/components/admin/InquiryInbox";
import OfferCatalog from "@/components/admin/OfferCatalog";
import { offerRecord, offerTypeLabels, offerStatusLabels, type Offer } from "@/lib/offers/model";
import { inquiryInitials, inquiryService, inquiryStatus, type Inquiry, type InquiryPatch } from "@/components/admin/inquiries";
import styles from "@/components/admin/admin.module.css";

export default function AdminPage() {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [siteDirty, setSiteDirty] = useState(false);
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);
  const [loadingStudent, setLoadingStudent] = useState(false);
  const studentRequest = useRef(0);
  const [dataUnavailable, setDataUnavailable] = useState(false);

  // Data lists
  const [students, setStudents] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [universities, setUniversities] = useState<UniversityRow[]>([]);
  const [packages, setPackages] = useState<Offer[]>([]);

  // Selected student details
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [studentDocs, setStudentDocs] = useState<any[]>([]);
  const [studentApp, setStudentApp] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [newMsg, setNewMsg] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Chat auto-scroll reference
  const chatEndRef = useRef<HTMLDivElement>(null);

  const supabase = createClient();
  const isDemo = user?.app_metadata?.demo === true;

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = async () => {
    // 1. Fetch inquiries
    const { data: inqs, error: inquiriesError } = await supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false });
    setInquiries(inqs || []);

    // 2. Fetch clients/students
    const { data: clients, error: studentsError } = await supabase
      .from("profiles")
      .select(`
        id, email, name, role, created_at,
        client_profiles (
          dossier_number,
          selected_service,
          assigned_advisor_id
        )
      `)
      .eq("role", "client")
      .order("created_at", { ascending: false });
    setStudents(clients || []);

    // 3. Fetch universities
    const { data: unis, error: universitiesError } = await supabase
      .from("universities")
      .select("*")
      .order("name", { ascending: true });
    setUniversities(unis || []);

    let packagesError = false;
    try {
      const result = await fetch("/api/admin/offers");
      if (!result.ok) throw new Error("Offers are unavailable");
      const { offers } = await result.json() as { offers: unknown[] };
      setPackages(offers.flatMap((offer) => {
        const parsed = offerRecord.safeParse(offer);
        return parsed.success ? [parsed.data] : [];
      }));
    } catch {
      packagesError = true;
    }
    setDataUnavailable(Boolean(inquiriesError || studentsError || universitiesError || packagesError));
  };

  useEffect(() => {
    const checkAuthAndLoad = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        window.location.href = "/login";
        return;
      }
      setUser(session.user);

      // Verify admin/advisor role
      const { data: prof } = await supabase
        .from("profiles")
        .select("id, name, role, email")
        .eq("id", session.user.id)
        .single();

      if (!prof || (prof.role !== "admin" && prof.role !== "advisor")) {
        window.location.href = "/portal";
        return;
      }
      setProfile(prof);

      const requested = new URL(window.location.href).searchParams.get("section");
      const section = adminSections.find(({ id }) => id === requested);
      if (section && (section.id !== "website" || prof.role === "admin")) setActiveTab(section.id);
      await loadData();
      setLoading(false);
    };

    checkAuthAndLoad();
  }, [supabase]);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Handle active student selection & load their dossier + chat
  const handleSelectStudent = async (student: any) => {
    const request = ++studentRequest.current;
    setLoadingStudent(true);
    setStudentApp(null);
    setStudentDocs([]);
    setSelectedStudent(student);
    setChatMessages([]);
    setNewMsg("");

    // Load active application
    const { data: apps } = await supabase
      .from("applications")
      .select("*")
      .eq("client_id", student.id)
      .order("created_at", { ascending: false });

    if (studentRequest.current !== request) return;
    const activeApp = apps?.[0] || null;
    setStudentApp(activeApp);

    if (activeApp) {
      // Load documents
      const { data: docs } = await supabase
        .from("documents")
        .select("*")
        .eq("application_id", activeApp.id)
        .order("created_at", { ascending: true });
      if (studentRequest.current !== request) return;
      setStudentDocs(docs || []);
    } else {
      setStudentDocs([]);
    }

    // Load chat messages
    const { data: msgs } = await supabase
      .from("chat_messages")
      .select("*")
      .or(`sender_id.eq.${student.id},recipient_id.eq.${student.id}`)
      .order("created_at", { ascending: true });
    if (studentRequest.current !== request) return;
    setChatMessages(msgs || []);
    setLoadingStudent(false);
  };

  // Chat subscription for active student
  useEffect(() => {
    if (!selectedStudent || isDemo) return;

    const channel = supabase
      .channel(`chat_admin_${selectedStudent.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages"
        },
        (payload) => {
          const newMsg = payload.new;
          if (newMsg.sender_id === selectedStudent.id || newMsg.recipient_id === selectedStudent.id) {
            setChatMessages(prev => {
              if (prev.some(m => m.id === newMsg.id)) return prev;
              return [...prev, newMsg];
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedStudent, supabase, isDemo]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim() || !user || !selectedStudent) return;

    const msgText = newMsg;
    setNewMsg("");

    const { error } = await supabase.from("chat_messages").insert({
      sender_id: user.id,
      recipient_id: selectedStudent.id,
      message_text: msgText,
      is_read: false,
    });

    if (error) {
      triggerToast("❌ Impossible d'envoyer le message.");
    }
  };

  // Image Upload Helper to Supabase Storage
  const handleUploadImage = async (file: File): Promise<string | null> => {
    try {
      const fileExt = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type];
      if (!fileExt || file.size > 5 * 1024 * 1024) {
        triggerToast("Choisissez une image JPEG, PNG ou WebP de 5 Mo maximum.");
        return null;
      }
      const fileName = `${Math.random().toString(36).substring(2, 15)}-${Date.now()}.${fileExt}`;
      const filePath = `catalog/${fileName}`;

      const { data, error } = await supabase.storage
        .from("assets")
        .upload(filePath, file);

      if (error) {
        triggerToast("❌ Échec de l'envoi de la photo: " + error.message);
        return null;
      }

      const { data: { publicUrl } } = supabase.storage
        .from("assets")
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (e) {
      triggerToast("❌ Erreur lors du chargement de la photo.");
      return null;
    }
  };

  // Document verification status updates
  const handleUpdateDocStatus = async (docId: string, status: string) => {
    const { error } = await supabase
      .from("documents")
      .update({ status })
      .eq("id", docId);

    if (error) {
      triggerToast("❌ Impossible de mettre à jour le statut.");
      return;
    }

    setStudentDocs(prev => prev.map(d => d.id === docId ? { ...d, status } : d));
    triggerToast("✓ Statut du document mis à jour.");

    // Send automated in-app notification to client
    await supabase.from("notifications").insert({
      user_id: selectedStudent.id,
      title: "Mise à jour de document",
      description: `Le statut du document a été changé en : ${status === "approved" ? "Approuvé" : status === "action_required" ? "Action Requis" : "En cours"}`,
      is_read: false
    });
  };

  // Inquiry actions
  const handleUpdateInquiry = async (id: string, fields: InquiryPatch) => {
    const inquiry = inquiries.find((item) => item.id === id);
    if (!inquiry?.revision) {
      triggerToast("Appliquez la migration de suivi des demandes.");
      return false;
    }
    try {
      const response = await fetch("/api/admin/inquiries", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, revision: inquiry.revision, fields }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setInquiries((current) => current.map((item) => item.id === id ? data.inquiry : item));
      triggerToast("Demande mise à jour.");
      return true;
    } catch (error) {
      triggerToast(error instanceof Error ? error.message : "Impossible de modifier la demande.");
      return false;
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F8F8]">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-[#0052cc] mx-auto" />
          <p className="text-sm font-semibold text-neutral-500">Chargement de la console d'administration...</p>
        </div>
      </div>
    );
  }

  const query = searchQuery.trim().toLocaleLowerCase("fr");
  const matches = (...values: unknown[]) => !query || values.some((value) =>
    typeof value === "string" && value.toLocaleLowerCase("fr").includes(query),
  );
  const inquiryCounts = { new: 0, contacted: 0, archived: 0 };
  for (const inquiry of inquiries) inquiryCounts[inquiryStatus(inquiry.status)] += 1;
  const filteredInquiries = inquiries.filter((item) => matches(item.name, item.phone, item.email, inquiryService(item.service_type), item.destination_or_package, item.message));
  const filteredStudents = students.filter((item) => matches(item.name, item.email, item.client_profiles?.[0]?.dossier_number));
  const filteredUniversities = universities.filter((item) => matches(item.name, item.country, item.city));
  const filteredPackages = packages.filter((item) => matches(item.title, offerTypeLabels[item.type], offerStatusLabels[item.status], item.duration, item.id));
  function openSection(tab: AdminTab) {
    if (activeTab === "website" && tab !== "website" && siteDirty && !confirm("Quitter le site sans enregistrer les modifications ?")) return;
    if (tab !== "website") setSiteDirty(false);
    setSearchQuery("");
    setActiveTab(tab);
    const url = new URL(window.location.href);
    if (tab === "overview") url.searchParams.delete("section");
    else url.searchParams.set("section", tab);
    window.history.replaceState(window.history.state, "", url);
  }

  return (
    <AdminShell
      activeTab={activeTab}
      onTabChange={openSection}
      adminName={isDemo ? "Compte de démo" : profile?.name || "Admin"}
      adminEmail={profile?.email || ""}
      isDemo={isDemo}
      canManageWebsite={profile?.role === "admin"}
      onLogout={handleSignOut}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Toast Notifier */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            role="status"
            className={styles.toast}
          >
            <span>{toastMessage}</span>
            <button type="button" onClick={() => setToastMessage(null)} aria-label="Fermer la notification">
              <X size={16} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {dataUnavailable && (
        <p role="status" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Certaines données sont indisponibles. Actualisez la page pour réessayer.
        </p>
      )}

      {/* OVERVIEW TAB */}
      {activeTab === "overview" && (
        <AdminOverview
          totals={dataUnavailable ? null : { students: students.length, universities: universities.length, packages: packages.length, inquiries: inquiryCounts }}
          onOpen={openSection}
        >
          <ActivityTable
            inquiries={filteredInquiries}
            onSelectInquiry={(inq) => {
              openSection("inquiries");
              setSelectedInquiryId(inq.id);
            }}
          />
        </AdminOverview>
      )}

      {/* CANDIDATURES / STUDENTS TAB */}
      {activeTab === "students" && (
        <div className={styles.studentLayout}>
          {/* Left panel: student dossiers list */}
          <section className={cn(styles.surface, styles.studentList)} aria-labelledby="student-list-title">
            <div className={styles.panelHeader}>
              <h2 id="student-list-title">Dossiers à consulter</h2>
              <p className="text-sm text-muted-foreground">{filteredStudents.length} {filteredStudents.length === 1 ? "dossier" : "dossiers"}</p>
            </div>

            <div className={styles.studentRows}>
              {filteredStudents.length === 0 && <p className={styles.empty}>Aucun dossier étudiant trouvé.</p>}
              {filteredStudents.map((student) => {
                const isSelected = selectedStudent?.id === student.id;
                const dNum = student.client_profiles?.[0]?.dossier_number;
                return (
                  <button
                    key={student.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectStudent(student)}
                    className={styles.studentRow}
                  >
                    <span className={styles.contactAvatar} aria-hidden="true">{inquiryInitials(student.name || "")}</span>
                    <span className={styles.studentIdentity}>
                      <strong>{student.name}</strong><small>{student.email}</small>
                      <span className={styles.studentMetadata}>
                        {dNum && <span>#{dNum}</span>}<span>{inquiryService(student.client_profiles?.[0]?.selected_service)}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right panel: dossier and messages */}
          <div className={styles.studentDetails}>
            {loadingStudent ? (
              <p role="status" className={styles.empty}>Chargement du dossier…</p>
            ) : selectedStudent ? (
              <>
                {/* Documents Verification Card */}
                <Card hoverable={false} className={cn(styles.surface, styles.dossier)}>
                  <div className={styles.dossierHeading}>
                    <span className={styles.dossierNumber}>
                      {selectedStudent.client_profiles?.[0]?.dossier_number ? "Dossier #" + selectedStudent.client_profiles[0].dossier_number : "Dossier étudiant"}
                    </span>
                    <h3 className={styles.dossierTitle}>
                      Candidature de {selectedStudent.name}
                    </h3>
                    {studentApp ? (
                      <p className={styles.dossierCopy}>
                        <strong>Projet :</strong> {studentApp.title} ({studentApp.destination})
                      </p>
                    ) : (
                      <p className={styles.dossierCopy}>Aucune candidature associée.</p>
                    )}
                  </div>

                  <div className={styles.documentList}>
                    <h4 className="text-sm font-bold">Documents <span className="font-normal text-muted-foreground">({studentDocs.length})</span></h4>
                    {studentDocs.length === 0 ? (
                      <p className="text-muted-foreground text-center italic text-xs py-6">Aucun document téléversé pour le moment.</p>
                    ) : (
                      studentDocs.map((doc) => {
                        const fileUrlPath = doc.file_url
                          ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/dossiers/${doc.file_url}`
                          : null;

                        return (
                          <div key={doc.id} className={styles.documentRow}>
                            <div className={styles.documentIdentity}>
                              <span><FileText size={17} aria-hidden="true" /></span>
                              <div><strong>{doc.name}</strong><small>{doc.category}</small></div>
                            </div>
                            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
                              {fileUrlPath ? (
                                <a
                                  href={fileUrlPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-3 py-1.5 bg-white border border-[#E9E9E9] rounded-lg text-[#666666] hover:bg-[#FAFAFA] hover:text-[#111111] transition-colors font-bold flex items-center gap-1.5"
                                >
                                  <Eye size={12} />
                                  <span>Voir</span>
                                </a>
                              ) : (!isDemo && doc.status !== "missing" && <span className="text-xs text-muted-foreground">Fichier indisponible</span>)}

                              {doc.status === "pending_verification" ? (
                                <div className="flex gap-1.5">
                                  <Button
                                    disabled={isDemo}
                                    onClick={() => handleUpdateDocStatus(doc.id, "approved")}
                                    className="h-8 bg-[#159768] hover:bg-[#0e8056] text-white text-[10px] font-bold rounded-lg px-3"
                                  >
                                    Approuver
                                  </Button>
                                  <Button
                                    disabled={isDemo}
                                    onClick={() => handleUpdateDocStatus(doc.id, "action_required")}
                                    className="h-8 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold rounded-lg px-3"
                                  >
                                    Correction
                                  </Button>
                                </div>
                              ) : (
                                <span className={`px-2.5 py-1 rounded-[6px] text-xs font-bold border ${
                                  doc.status === "approved"
                                    ? "bg-[#DFF5E9] text-[#226747] border-emerald-100"
                                    : doc.status === "action_required"
                                    ? "bg-[#FDE9E9] text-[#9f3030] border-red-100"
                                    : "bg-[#F3F3F3] text-slate-500 border-[#E9E9E9]"
                                }`}>
                                  {doc.status === "approved" ? "Approuvé" : doc.status === "action_required" ? "Correction demandée" : doc.status === "missing" ? "Manquant" : "En attente"}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </Card>

                {/* Real-time Messenger Card */}
                <Card hoverable={false} className={cn(styles.surface, styles.chat)}>
                  <div className={styles.chatHeader}>
                    <Avatar className="h-[32px] w-[32px] border border-white/10">
                      <AvatarFallback className="bg-[#ece9fb] text-[#433bb7] text-xs font-bold">
                        {inquiryInitials(selectedStudent.name || "")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3>Messages du dossier</h3>
                      <span>{selectedStudent.name}</span>
                    </div>
                  </div>

                  {/* Messages list */}
                  <div className={styles.chatMessages}>
                    {chatMessages.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground italic text-xs">
                        Aucun message échangé pour le moment.
                      </div>
                    ) : (
                      chatMessages.map((m) => {
                        const isSelf = m.sender_id === user?.id;
                        return (
                          <div
                            key={m.id}
                            className={cn("flex flex-col max-w-[80%] font-sans", isSelf ? "ml-auto items-end" : "mr-auto items-start")}
                          >
                            <div
                              className={cn(
                                "p-3 rounded-2xl leading-relaxed text-xs shadow-sm border",
                                isSelf
                                  ? "bg-[#0052cc] text-white border-blue-600 rounded-tr-none"
                                  : "bg-white text-neutral-800 border-[#E9E9E9] rounded-tl-none"
                              )}
                            >
                              <p>{m.message_text}</p>
                            </div>
                            <span className="text-[8px] text-muted-foreground mt-1 px-1">
                              {new Date(m.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                        );
                      })
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Chat Input Form */}
                  <form onSubmit={handleSendMessage} className={styles.chatForm}>
                    <Input
                      type="text"
                      disabled={isDemo}
                      aria-label="Message au candidat"
                      placeholder={isDemo ? "Messagerie en lecture seule" : `Répondre à ${selectedStudent.name}…`}
                      value={newMsg}
                      onChange={(e) => setNewMsg(e.target.value)}
                      className="flex-1 bg-[#FAFAFA] rounded-lg px-3.5 py-2 border border-[#E9E9E9] text-xs outline-none focus:border-[#0052cc] focus:bg-white transition-all h-9"
                    />
                    <Button
                      type="submit"
                      disabled={isDemo || !newMsg.trim()}
                      className={styles.primaryAction}
                    >
                      Envoyer
                    </Button>
                  </form>
                </Card>
              </>
            ) : (
              <div className={cn(styles.surface, styles.studentEmpty)}>
                <span className={styles.sectionIcon}><FileText size={22} aria-hidden="true" /></span>
                <h2>Ouvrir un dossier</h2>
                <p>Sélectionnez un étudiant pour consulter ses documents et ses messages.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "inquiries" && (
        <InquiryInbox inquiries={filteredInquiries} selectedId={selectedInquiryId}
          onSelect={setSelectedInquiryId} onUpdate={handleUpdateInquiry} />
      )}

      {/* UNIVERSITIES CATALOG TAB */}
      {activeTab === "universities" && <UniversityWorkspace rows={filteredUniversities} canEdit={profile?.role === "admin"} uploadPhoto={handleUploadImage}
        onSaved={(row) => {
          setUniversities((current) => [...current.filter((entry) => entry.id !== row.id), row].sort((a, b) => a.name.localeCompare(b.name, "fr")));
          triggerToast("Université enregistrée.");
        }} />}
      {activeTab === "website" && profile?.role === "admin" && <WebsiteEditor uploadPhoto={handleUploadImage} onDirty={setSiteDirty} />}

      {activeTab === "packages" && (
        <OfferCatalog offers={filteredPackages} canEdit={profile?.role === "admin"} uploadPhoto={handleUploadImage}
          onSaved={(offer) => {
            setPackages((current) => [...current.filter((item) => item.id !== offer.id), offer].sort((a, b) => a.display_order - b.display_order || a.id.localeCompare(b.id)));
          }} />
      )}

    </AdminShell>
  );
}
