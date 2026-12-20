/** Store Sri Lankan mobiles as 07XXXXXXXX so 077..., 947... and +947... all match. */
export function normalizePhone(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (/^94(7\d{8})$/.test(digits)) return `0${digits.slice(2)}`;
  if (/^7\d{8}$/.test(digits)) return `0${digits}`;
  if (/^07\d{8}$/.test(digits)) return digits;
  return String(value ?? "").trim();
}
