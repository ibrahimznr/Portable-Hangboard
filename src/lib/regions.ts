import { COUNTRY_NAMES } from "./countries";
import { US_STATES } from "./us-states";

const CA_PROVINCES = [
  ["AB", "Alberta"], ["BC", "British Columbia"], ["MB", "Manitoba"], ["NB", "New Brunswick"], ["NL", "Newfoundland and Labrador"],
  ["NT", "Northwest Territories"], ["NS", "Nova Scotia"], ["NU", "Nunavut"], ["ON", "Ontario"], ["PE", "Prince Edward Island"],
  ["QC", "Quebec"], ["SK", "Saskatchewan"], ["YT", "Yukon"],
].map(([code, name]) => ({ code, name }));

type Rules = { region: string; regions: { code: string; name: string }[] | null; postal: string; postalRe: RegExp | null; postalRequired: boolean };

/** Eyaleti listeden seçilen, posta kodu biçimi denetlenen ülkeler */
const STRICT: Record<string, Rules> = {
  US: { region: "State", regions: US_STATES, postal: "ZIP code", postalRe: /^\d{5}(-\d{4})?$/, postalRequired: true },
  CA: { region: "Province", regions: CA_PROVINCES, postal: "Postal code", postalRe: /^[a-z]\d[a-z][ -]?\d[a-z]\d$/i, postalRequired: true },
};

/** Posta kodu kullanmayan ülkeler */
const NO_POSTAL = new Set(
  ("AE AG AO AW BF BI BJ BO BQ BS BW BZ CD CF CG CI CK CM CW DJ DM ER FJ GA GD GH GM GN GQ GY HK JM KI KM KN KP LY ML MO MR MW " +
    "NR NU QA RW SB SC SL SR SS ST SX TD TG TK TL TO TT TV UG VU YE ZW").split(" ")
);

export function addressRules(country: string): Rules {
  if (Object.hasOwn(STRICT, country)) return STRICT[country];
  const postalRequired = !NO_POSTAL.has(country);
  return { region: "State/Region (optional)", regions: null, postal: postalRequired ? "Postal code" : "Postal code (optional)", postalRe: null, postalRequired };
}

export const isCountry = (v: unknown): v is string => typeof v === "string" && Object.hasOwn(COUNTRY_NAMES, v);
export const countryName = (code: string) => (isCountry(code) ? COUNTRY_NAMES[code] : code);

/** Önce ABD ve Kanada, sonra ada göre */
export const byCountry = (a: string, b: string) => {
  const rank = (c: string) => (c === "US" ? 0 : c === "CA" ? 1 : 2);
  return rank(a) - rank(b) || countryName(a).localeCompare(countryName(b), "en");
};
export const ALL_COUNTRIES = Object.keys(COUNTRY_NAMES).sort(byCountry);
