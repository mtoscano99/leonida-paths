import { setRequestLocale } from "next-intl/server";
import { getCampaign } from "@/lib/data/content";
import PageTransition from "@/components/PageTransition";
import CompareClient from "@/components/CompareClient";

export default async function ComparePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const campaign = await getCampaign();
  return (
    <PageTransition>
      <CompareClient campaign={campaign} />
    </PageTransition>
  );
}
