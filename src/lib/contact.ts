import * as Linking from "expo-linking";

const digits = (s: string) => s.replace(/\D/g, "");

/** Bangladesh numbers in international form for WhatsApp: 01711-245678 → 8801711245678. */
export function waNumber(phone: string): string {
  const d = digits(phone);
  if (d.startsWith("880")) return d;
  if (d.startsWith("0")) return `880${d.slice(1)}`;
  return d;
}

export const call = (phone: string) => Linking.openURL(`tel:${digits(phone)}`);

/** Opens WhatsApp with the number and a message filled in. */
export const whatsapp = (phone: string, message = "") =>
  Linking.openURL(`https://wa.me/${waNumber(phone)}${message ? `?text=${encodeURIComponent(message)}` : ""}`);

export const email = (to: string, subject: string, body: string) =>
  Linking.openURL(`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
