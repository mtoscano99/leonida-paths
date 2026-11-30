import { setRequestLocale } from "next-intl/server";
import PageTransition from "@/components/PageTransition";
import SubmissionForm from "@/components/SubmissionForm";

export default async function SubmitPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageTransition>
      <div className="mx-auto max-w-xl"><SubmissionForm /></div>
    </PageTransition>
  );
}
