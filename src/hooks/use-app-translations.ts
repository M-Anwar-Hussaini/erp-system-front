"use client";

import { useLocale, useMessages } from "next-intl";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { Locale } from "@/i18n/routing";
import { getDirection } from "@/lib/utils/locale";

export function useAppTranslations() {
  const locale = useLocale() as Locale;
  const messages = useMessages() as Record<string, unknown>;
  const { darkmode, setdarkmode, toggledarkmode } = useTheme();

  return {
    lang: locale,
    setLang: () => undefined,
    t: messages,
    dir: getDirection(locale),
    darkmode,
    setdarkmode,
    toggledarkmode,
  };
}

export const useLanguage = useAppTranslations;
