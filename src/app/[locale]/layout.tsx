// @ts-nocheck
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { App } from "antd";
import { routing, type Locale } from "@/i18n/routing";
import { getDirection } from "@/lib/utils/locale";
import ReduxProvider from "@/components/providers/ReduxProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import "../globals.css";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} dir={getDirection(locale as Locale)}>
      <body suppressHydrationWarning>
        <NextIntlClientProvider messages={messages}>
          <AntdRegistry>
            <App>
              <ThemeProvider>
                <ReduxProvider>{children}</ReduxProvider>
              </ThemeProvider>
            </App>
          </AntdRegistry>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
