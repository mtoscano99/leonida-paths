import { setRequestLocale } from "next-intl/server";
import { getCampaign } from "@/lib/data/content";
import PageTransition from "@/components/PageTransition";
import MapClient from "@/components/MapClient";

export default async function MapPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const campaign = await getCampaign();
  return (
    <PageTransition>
      <MapClient campaign={campaign} />
    </PageTransition>
  );
}
