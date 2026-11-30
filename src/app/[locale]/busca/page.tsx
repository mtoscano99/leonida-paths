import { setRequestLocale } from "next-intl/server";
import { getCampaign } from "@/lib/data/content";
import PageTransition from "@/components/PageTransition";
import SearchClient from "@/components/SearchClient";

export default async function SearchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const campaign = await getCampaign();
  return (
    <PageTransition>
      <SearchClient campaign={campaign} />
    </PageTransition>
  );
}
