import { adminResponse, getAgencySession } from "@/lib/admin/access";
import { inquiryService, inquiryStatuses } from "@/components/admin/inquiries";

function cell(value: unknown) {
  let text = String(value ?? "");
  if (/^(?:\s*[=+@-]|[\t\r\n])/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export async function GET() {
  const { user, isStaff, supabase } = await getAgencySession();
  if (!user || !isStaff) return adminResponse({ message: "Accès réservé à l’agence." }, user ? 403 : 401);
  const rows = [];
  const size = 750;
  for (let start = 0; ; start += size) {
    const { data, error } = await supabase.from("inquiries").select("name,email,phone,service_type,destination_or_package,status,priority,decision,created_at")
      .order("created_at", { ascending: false }).order("id").range(start, start + size - 1);
    if (error || !data) return adminResponse({ message: "Impossible d’exporter les demandes." }, 503);
    rows.push(...data);
    if (data.length < size) break;
  }
  const decisions: Record<string, string> = { pending: "À décider", accepted: "Acceptée", declined: "Refusée" };
  const headings = ["Nom", "Email", "Téléphone", "Service", "Projet", "Statut", "Priorité", "Décision", "Date"];
  const csv = [headings, ...rows.map((row) => [row.name, row.email, row.phone, inquiryService(row.service_type),
    row.destination_or_package, inquiryStatuses.find((status) => status.id === row.status)?.label ?? row.status,
    row.priority === "urgent" ? "Urgente" : "Normale", decisions[row.decision] ?? "", row.created_at])]
    .map((row) => row.map(cell).join(";")).join("\r\n");
  return new Response("\uFEFF" + csv, { headers: {
    "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="land-travel-demandes.csv"',
    "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
  } });
}
