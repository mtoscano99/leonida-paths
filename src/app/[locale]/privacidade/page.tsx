import { getTranslations, setRequestLocale } from "next-intl/server";
import PageTransition from "@/components/PageTransition";

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const pt = locale === "pt";
  return (
    <PageTransition>
      <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
      <div className="mt-6 max-w-3xl space-y-4 text-sm leading-relaxed text-text-muted">
        {pt ? (
          <>
            <p><strong className="text-text">Controlador.</strong> Esta política segue a Lei Geral de Proteção de Dados (LGPD — Lei 13.709/2018). O controlador dos dados é a equipe do Leonida Paths.</p>
            <p><strong className="text-text">O que coletamos.</strong> (a) Visitante sem conta: progresso do simulador e filtro de spoilers ficam só no seu navegador (localStorage). (b) Com conta: e-mail, nome de usuário, campanhas salvas, votos, envios e comentários. (c) Com seu consentimento: eventos de uso para analytics.</p>
            <p><strong className="text-text">Base legal.</strong> Execução de contrato (conta e progresso), consentimento (cookies analíticos) e legítimo interesse (segurança e prevenção a spam).</p>
            <p><strong className="text-text">Cookies.</strong> Essenciais: sessão e preferências. Analíticos: somente após aceite no banner. Você pode mudar a escolha limpando os dados do site no navegador.</p>
            <p><strong className="text-text">Compartilhamento.</strong> Não vendemos dados. Usamos operadores para infraestrutura (hospedagem, banco de dados, e-mail transacional), sempre sob contrato.</p>
            <p><strong className="text-text">Seus direitos.</strong> Você pode confirmar, acessar, corrigir, anonizar, portar ou eliminar seus dados, e revogar consentimentos, pelo e-mail do projeto. Você também pode reclamar à ANPD.</p>
            <p><strong className="text-text">Retenção.</strong> Guardamos os dados enquanto a conta existir. Apagar a conta remove perfil, campanhas, votos e comentários em até 30 dias.</p>
            <p><strong className="text-text">Transferência internacional.</strong> Os operadores podem processar dados fora do Brasil, com salvaguardas contratuais adequadas.</p>
            <p><strong className="text-text">Menores.</strong> O site é sobre um jogo para maiores de 18 anos. Não coletamos dados de menores intencionalmente.</p>
          </>
        ) : (
          <>
            <p><strong className="text-text">Controller.</strong> This policy follows Brazil's LGPD (Law 13.709/2018). The data controller is the Leonida Paths team.</p>
            <p><strong className="text-text">What we collect.</strong> (a) Without an account: simulator progress and spoiler filter stay only in your browser (localStorage). (b) With an account: e-mail, username, saved runs, votes, submissions and comments. (c) With consent: usage events for analytics.</p>
            <p><strong className="text-text">Legal bases.</strong> Contract performance (account and progress), consent (analytics cookies) and legitimate interest (security and spam prevention).</p>
            <p><strong className="text-text">Cookies.</strong> Essential: session and preferences. Analytics: only after you accept in the banner. You can change your choice by clearing site data in your browser.</p>
            <p><strong className="text-text">Sharing.</strong> We don't sell data. We use processors for infrastructure (hosting, database, transactional e-mail), always under contract.</p>
            <p><strong className="text-text">Your rights.</strong> You may confirm, access, correct, anonymize, port or delete your data, and revoke consent, via the project's e-mail. You may also complain to the ANPD.</p>
            <p><strong className="text-text">Retention.</strong> We keep data while your account exists. Deleting the account removes profile, runs, votes and comments within 30 days.</p>
            <p><strong className="text-text">International transfer.</strong> Processors may handle data outside Brazil, under appropriate contractual safeguards.</p>
            <p><strong className="text-text">Minors.</strong> The site covers an 18+ game. We do not knowingly collect data from minors.</p>
          </>
        )}
      </div>
    </PageTransition>
  );
}
