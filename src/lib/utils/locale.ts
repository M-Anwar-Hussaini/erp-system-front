import type { Locale } from "@/i18n/routing";

export function formatNumber(value: number, locale: Locale): string {
  const intlLocale = locale === "fa" ? "fa-AF" : "en-US";
  return value.toLocaleString(intlLocale);
}

export function formatDate(date: Date | string, locale: Locale): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const intlLocale = locale === "fa" ? "fa-AF" : "en-US";
  return d.toLocaleDateString(intlLocale);
}

export function getDirection(locale: Locale): "ltr" | "rtl" {
  return locale === "fa" ? "rtl" : "ltr";
}
