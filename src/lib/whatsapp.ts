import { siteConfig } from "@/data/site";

export function createWhatsappLink(message: string, whatsapp = siteConfig.contact.whatsapp) {
  const number = whatsapp.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
