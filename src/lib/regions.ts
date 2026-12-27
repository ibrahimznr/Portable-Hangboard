import { US_STATES } from "./us-states";

const CA_PROVINCES = [
  ["AB", "Alberta"], ["BC", "British Columbia"], ["MB", "Manitoba"], ["NB", "New Brunswick"], ["NL", "Newfoundland and Labrador"],
  ["NT", "Northwest Territories"], ["NS", "Nova Scotia"], ["NU", "Nunavut"], ["ON", "Ontario"], ["PE", "Prince Edward Island"],
  ["QC", "Quebec"], ["SK", "Saskatchewan"], ["YT", "Yukon"],
].map(([code, name]) => ({ code, name }));

/** Gönderim yapılan ülkeler */
export const COUNTRIES = {
  US: { name: "United States", region: "State", regions: US_STATES, postal: "ZIP code", postalRe: /^\d{5}(-\d{4})?$/ },
  CA: { name: "Canada", region: "Province", regions: CA_PROVINCES, postal: "Postal code", postalRe: /^[a-z]\d[a-z][ -]?\d[a-z]\d$/i },
} as const;

export type CountryCode = keyof typeof COUNTRIES;
export const COUNTRY_CODES = Object.keys(COUNTRIES) as [CountryCode, ...CountryCode[]];
export const isCountry = (v: string | undefined): v is CountryCode => v != null && Object.hasOwn(COUNTRIES, v);
