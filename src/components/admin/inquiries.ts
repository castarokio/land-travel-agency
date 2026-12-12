export type InquiryStatus = "new" | "contacted" | "archived";

export type InquiryDecision = "pending" | "accepted" | "declined";
export type InquiryPriority = "normal" | "urgent";
export type InquiryPatch = { status?: InquiryStatus; decision?: InquiryDecision; priority?: InquiryPriority; staff_note?: string };

export interface Inquiry {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  service_type?: string | null;
  destination_or_package?: string | null;
  message?: string | null;
  preferred_contact?: string | null;
  created_at: string;
  status?: string | null;
  revision?: string;
  offer_id?: string | null;
  study_offer_id?: string | null;
  decision?: InquiryDecision;
  priority?: InquiryPriority;
  staff_note?: string;
  activity?: { at: string; status: InquiryStatus; priority: InquiryPriority; decision: InquiryDecision; noteEdited: boolean }[];
}

export const inquiryStatuses = [
  { id: "new", label: "Nouvelle" },
  { id: "contacted", label: "Contactée" },
  { id: "archived", label: "Archivée" },
] as const;

export function inquiryStatus(status: Inquiry["status"]): InquiryStatus {
  if (status === "contacted") return status;
  if (status === "archived" || status === "processed") return "archived";
  return "new";
}

export function inquiryService(service: Inquiry["service_type"]) {
  switch (service) {
    case "study":
    case "study-abroad":
      return "Études à l’étranger";
    case "tourism_local":
      return "Tourisme local";
    case "tourism_international":
      return "Tourisme international";
    case "tourism":
      return "Tourisme";
    case "omra":
      return "Omra";
    default:
      return "Contact général";
  }
}

export function inquiryDate(timestamp: string) {
  const date = new Date(timestamp);
  return Number.isNaN(date.valueOf()) ? "Date inconnue" : new Intl.DateTimeFormat("fr-DZ", { dateStyle: "medium" }).format(date);
}

export function inquiryInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}
