export async function submitOfferInquiry(id: string, contact: { name: string; email: string; phone: string; notes?: string }, date: string, group: string, kind: "travel" | "study" = "travel") {
  try {
    const result = await fetch("/api/offers/inquiry", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...contact, date, group, kind }),
    });
    if (result.ok) return null;
    const body = await result.json();
    return typeof body.message === "string" ? body.message : "La demande n’a pas été enregistrée.";
  } catch {
    return "Connexion interrompue. Réessayez dans un instant.";
  }
}
