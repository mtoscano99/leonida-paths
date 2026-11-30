import type { Metadata, Viewport } from "next";
import { Anton, Bebas_Neue, Inter, Pacifico } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import Providers from "@/components/Providers";
import ServiceWorker from "@/components/ServiceWorker";
import "../globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton-var" });
const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas-var" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter-var" });
const pacifico = Pacifico({ weight: "400", subsets: ["latin"], variable: "--font-pacifico-var" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://leonidapaths.vercel.app"),
  title: { default: "Leonida Paths — Guia de escolhas do GTA 6", template: "%s · Leonida Paths" },
  description: "A árvore completa de decisões da campanha do GTA 6: missões, escolhas, consequências e finais. Projeto de fãs.",
  openGraph: { siteName: "Leonida Paths", type: "website" },
  manifest: "/manifest.webmanifest"
};

export const viewport: Viewport = { themeColor: "#0B0614" };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!(routing.locales as readonly string[]).includes(locale)) notFound();
  const messages = await getMessages();
  return (
    <html lang={locale === "pt" ? "pt-BR" : "en"} className={`${anton.variable} ${bebas.variable} ${inter.variable} ${pacifico.variable}`}>
      <body>
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface-2 focus:px-4 focus:py-2">Pular para o conteúdo</a>
            <Header />
            <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6">{children}</main>
            <Footer />
            <CookieConsent />
            <ServiceWorker />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
