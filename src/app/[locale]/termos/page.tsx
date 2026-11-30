import { getTranslations, setRequestLocale } from "next-intl/server";
import PageTransition from "@/components/PageTransition";

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("terms");
  const pt = locale === "pt";
  return (
    <PageTransition>
      <h1 className="font-title gradient-sunset-text text-3xl">{t("title")}</h1>
      <div className="prose-invert mt-6 max-w-3xl space-y-4 text-sm leading-relaxed text-text-muted">
        {pt ? (
          <>
            <p><strong className="text-text">1. O serviço.</strong> O Leonida Paths é um projeto de fãs, sem afiliação com a Rockstar Games ou a Take-Two Interactive. GTA e Grand Theft Auto são marcas de seus respectivos donos. O nome do jogo aparece apenas em texto descritivo, para fins de referência.</p>
            <p><strong className="text-text">2. Conteúdo.</strong> As informações sobre missões, escolhas e finais vêm de guias públicos e de envios da comunidade, e podem conter erros. Níveis de confiança (confirmado, comunidade, não verificado) indicam o estado de cada informação.</p>
            <p><strong className="text-text">3. Sua conta.</strong> Você é responsável pelo que envia. Envios precisam de prova (vídeo ou print) e declaração de licença da mídia. Conteúdo enviado pode ser moderado, editado ou removido.</p>
            <p><strong className="text-text">4. Conduta.</strong> É proibido enviar conteúdo ilegal, ofensivo, spam ou mídia de terceiros sem licença. A moderação pode suspender contas.</p>
            <p><strong className="text-text">5. Propriedade.</strong> O código, o logo e as ilustrações originais do site são do projeto. Você mantém os direitos do que envia, mas concede ao site licença não exclusiva para exibir o conteúdo enviado.</p>
            <p><strong className="text-text">6. Sem garantias.</strong> O serviço é oferecido "como está", sem garantia de disponibilidade ou precisão.</p>
            <p><strong className="text-text">7. Contato.</strong> Dúvidas sobre estes termos: fale com a equipe pelo e-mail do projeto.</p>
          </>
        ) : (
          <>
            <p><strong className="text-text">1. The service.</strong> Leonida Paths is a fan project, not affiliated with Rockstar Games or Take-Two Interactive. GTA and Grand Theft Auto are trademarks of their respective owners. The game's name appears only in descriptive text, for reference.</p>
            <p><strong className="text-text">2. Content.</strong> Information about missions, choices and endings comes from public guides and community submissions, and may contain errors. Confidence levels (confirmed, community, unverified) show the state of each entry.</p>
            <p><strong className="text-text">3. Your account.</strong> You are responsible for what you submit. Submissions require evidence (video or screenshot) and a media license declaration. Submitted content may be moderated, edited or removed.</p>
            <p><strong className="text-text">4. Conduct.</strong> Do not submit illegal, offensive or spam content, or third-party media without a license. Moderation may suspend accounts.</p>
            <p><strong className="text-text">5. Ownership.</strong> The site's code, logo and original illustrations belong to the project. You keep rights to what you submit, but grant the site a non-exclusive license to display it.</p>
            <p><strong className="text-text">6. No warranties.</strong> The service is provided "as is", with no guarantee of availability or accuracy.</p>
            <p><strong className="text-text">7. Contact.</strong> Questions about these terms: reach the team at the project's e-mail.</p>
          </>
        )}
      </div>
    </PageTransition>
  );
}
