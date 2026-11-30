import { setRequestLocale } from "next-intl/server";
import PageTransition from "@/components/PageTransition";
import SignInForm from "@/components/SignInForm";

export default async function SignInPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageTransition>
      <div className="mx-auto max-w-md"><SignInForm /></div>
    </PageTransition>
  );
}
