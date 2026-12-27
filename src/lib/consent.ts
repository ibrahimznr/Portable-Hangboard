export const CONSENT_COOKIE = "cookie_consent";
export type Consent = "accepted" | "declined";
export const parseConsent = (v: string | undefined): Consent | null => (v === "accepted" || v === "declined" ? v : null);

/** Google Analytics 4 ölçüm kimliği (G-XXXXXXXXXX); geçersizse boş döner. */
export const cleanGaId = (v: string | undefined) => {
  const id = (v ?? "").trim().toUpperCase();
  return /^G-[A-Z0-9]{4,20}$/.test(id) ? id : "";
};
