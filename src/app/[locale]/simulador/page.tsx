import { setRequestLocale } from "next-intl/server";
import { getCampaign } from "@/lib/data/content";
import PageTransition from "@/components/PageTransition";
import SimulatorClient from "@/components/SimulatorClient";

export default async function SimulatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const campaign = await getCampaign();
  return (
    <PageTransition>
      <SimulatorClient campaign={campaign} />
    </PageTransition>
  );
}
