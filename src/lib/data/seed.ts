import type { Campaign, Chapter, ChoiceOption, Decision, Ending, Flag, Mission } from "./types";
import { SOURCES } from "./sources";

// Conteúdo levantado em guias públicos de walkthrough (links em `sources` de cada item).
// confidence: "confirmed" = coberto por guia estabelecido; "community" = reportado pela
// comunidade, não confirmado; "unverified" = inferência nossa, a validar.
const { pcgamerMissions, thereplaylabChoices, gtabaseEndings, pcgamerEndings, gtaGuideChoices } = SOURCES;

const chapters: Chapter[] = [
  { id: 1, number: 1, slug: "capitulo-1-just-like-paradise", titlePt: "Capítulo 1 — Just Like Paradise", titleEn: "Chapter 1 — Just Like Paradise", summaryPt: "Jason e Lucia se conhecem em Leonida.", summaryEn: "Jason and Lucia meet in Leonida.", sources: [pcgamerMissions] },
  { id: 2, number: 2, slug: "capitulo-2-paradise-lost", titlePt: "Capítulo 2 — Paradise Lost", titleEn: "Chapter 2 — Paradise Lost", summaryPt: "A vida em Port Gellhorn.", summaryEn: "Life in Port Gellhorn.", sources: [pcgamerMissions] },
  { id: 3, number: 3, slug: "capitulo-3-tits-ass-drug-money", titlePt: "Capítulo 3 — Tits Ass Drug Money", titleEn: "Chapter 3 — Tits Ass Drug Money", summaryPt: "Vice City e os grandes contatos.", summaryEn: "Vice City and the big contacts.", sources: [pcgamerMissions] },
  { id: 4, number: 4, slug: "capitulo-4-vice-city-baby", titlePt: "Capítulo 4 — Vice City, Baby", titleEn: "Chapter 4 — Vice City, Baby", summaryPt: "A dupla monta a operação em Ocean Beach.", summaryEn: "The duo sets up shop in Ocean Beach.", sources: [pcgamerMissions] },
  { id: 5, number: 5, slug: "capitulo-5-top-of-the-world", titlePt: "Capítulo 5 — Top of the World, Ma", titleEn: "Chapter 5 — Top of the World, Ma", summaryPt: "O ponto sem volta e o final.", summaryEn: "The point of no return and the finale.", sources: [pcgamerMissions] }
];

// Mecânica real dos finais (fonte: gtabase/pcgamer): relação Jason & Lucia em 4 níveis,
// Family Savings no app BuckMe até $2.000.000, e Criminal Profile de cada um
// (Professional → Hardened → Violent → Psycho → Irredeemable).
const flags: Flag[] = [
  { key: "relationship", labelPt: "Relação Jason & Lucia", labelEn: "Jason & Lucia relationship", kind: "score", min: -100, max: 100, def: 0 },
  { key: "family_savings", labelPt: "Family Savings (BuckMe)", labelEn: "Family Savings (BuckMe)", kind: "score", min: 0, max: 100, def: 0 },
  { key: "profile_jason", labelPt: "Perfil criminal do Jason", labelEn: "Jason's criminal profile", kind: "score", min: 0, max: 100, def: 0 },
  { key: "profile_lucia", labelPt: "Perfil criminal da Lucia", labelEn: "Lucia's criminal profile", kind: "score", min: 0, max: 100, def: 0 },
  { key: "deal_taken", labelPt: "Aceitou o acordo do Méndez", labelEn: "Took Méndez's deal", kind: "boolean", min: 0, max: 1, def: 0 },
  { key: "swim", labelPt: "Escolheu 'Swim for It'", labelEn: "Chose 'Swim for It'", kind: "boolean", min: 0, max: 1, def: 0 },
  { key: "tower_defend", labelPt: "Defendeu o Jason na torre", labelEn: "Defended Jason at the tower", kind: "boolean", min: 0, max: 1, def: 0 }
];

// [slug, EN, PT, resumoEN, resumoPT, personagem, opcional?, capítulo]
type MRow = [string, string, string, string, string, Mission["character"], (1 | undefined)?];
function buildChapter(ch: number, rows: MRow[]): Mission[] {
  return rows.map(([slug, en, pt, sEn, sPt, c, opt], i) => ({
    id: `m-${slug}`,
    chapterId: ch,
    orderIndex: i + 1,
    slug,
    titlePt: pt, titleEn: en,
    summaryPt: sPt, summaryEn: sEn,
    character: c,
    isOptional: !!opt,
    confidence: "confirmed",
    sources: [pcgamerMissions]
  }));
}

const ch1 = buildChapter(1, [
  ["prologue", "Prologue", "Prólogo", "Lucia meets with her counselor.", "Lucia se encontra com a conselheira.", "lucia"],
  ["gone-fishing", "Gone Fishing", "Pescaria", "Jason and Donnie do some smuggling.", "Jason e Donnie fazem um contrabando.", "jason"],
  ["gear-up", "Gear Up", "Preparação", "Jason buys a longarm.", "Jason compra uma arma longa.", "jason"],
  ["just-a-scratch", "Just A Scratch", "Só um Arranhão", "Jason gets his Ganado repaired.", "Jason conserta o Ganado dele.", "jason"],
  ["lab-fees", "Lab Fees", "Taxas do Laboratório", "Jason collects some rent.", "Jason cobra uns aluguéis.", "jason"],
  ["unwanted-attention", "Unwanted Attention", "Atenção Indesejada", "Cal and Jason head to Hamlet.", "Cal e Jason vão até Hamlet.", "jason"],
  ["pipework", "Pipework", "Encanamento", "Jason does some DIY.", "Jason faz uns reparos.", "jason"],
  ["hey-arnold", "Hey Arnold!", "Ei, Arnold!", "Brian, Jason, and Cal track down a broker.", "Brian, Jason e Cal rastreiam um corretor.", "jason"],
  ["island-dreams", "Island Dreams", "Sonhos da Ilha", "Jason goes diving.", "Jason vai mergulhar.", "jason"],
  ["feng-shui", "Feng Shui", "Feng Shui", "Jason and Cal move furniture.", "Jason e Cal movem móveis.", "jason"],
  ["coming-home", "Coming Home", "Voltando pra Casa", "Hello Lucia.", "Olá, Lucia.", "both"],
  ["buck-me", "Buck Me", "Buck Me", "Jason and Lucia do some banking.", "Jason e Lucia resolvem o banco.", "both"],
  ["clean-up-after-donnie", "Clean Up After Donnie", "Limpando a Barra do Donnie", "Jason retrieves a package.", "Jason recupera um pacote.", "jason"],
  ["down-to-earth", "Down to Earth", "De Volta à Terra", "Jason and Lucia do some smuggling.", "Jason e Lucia fazem um contrabando.", "both"],
  ["clear-skies", "Clear Skies", "Céu Limpo", "Jason and Donnie visit some bikers.", "Jason e Donnie visitam uns motoqueiros.", "jason"],
  ["day-release", "Day Release", "Saída Temporária", "Mattia, Jason, and Lucia have a night out.", "Mattia, Jason e Lucia saem à noite.", "both"],
  ["swamped", "Swamped", "Atolados", "Jason, Brian, and Lorrie meet the Kingfishers.", "Jason, Brian e Lorrie conhecem os Kingfishers.", "both"],
  ["ch1-m18", "(missão 18)", "(missão 18)", "Redacted for spoilers in the source list.", "Nome omitido por spoiler na fonte.", "both"],
  ["recalibration", "Recalibration", "Recalibração", "Jason and Lucia hang with Cal.", "Jason e Lucia passam um tempo com o Cal.", "both"],
  ["tourist-trap", "Tourist Trap", "Cilada de Turista", "Jason and Lucia do a pick-up job.", "Jason e Lucia fazem um trabalho de retirada.", "both"],
  ["home-sweet-home", "Home Sweet Home", "Lar Doce Lar", "Lucia returns.", "Lucia retorna.", "lucia"],
  ["discharge-time", "Discharge Time", "Hora da Alta", "Lucia checks on Jason.", "Lucia vai ver como Jason está.", "lucia"]
]);

const ch2 = buildChapter(2, [
  ["whats-in-the-bag", "What's in the Bag?", "O Que Tem na Bolsa?", "Welcome to Port Gellhorn.", "Boas-vindas a Port Gellhorn.", "both"],
  ["ambulance-chaser", "Ambulance Chaser", "Caçador de Ambulância", "Lucia disposes of an ambulance.", "Lucia se livra de uma ambulância.", "lucia"],
  ["just-moved-in", "Just Moved In", "Recém-mudada", "Lucia goes shopping.", "Lucia vai às compras.", "lucia"],
  ["girls-trip", "Girls' Trip", "Viagem das Garotas", "Lucia makes a friend.", "Lucia faz uma amiga.", "lucia"],
  ["moses", "Moses", "Moses", "Lucia gets a slim jim.", "Lucia consegue uma micha.", "lucia"],
  ["daily-driver", "Daily Driver", "Carro do Dia a Dia", "Lucia does a grand theft auto.", "Lucia rouba um carro.", "lucia"],
  ["slam-dunk", "Slam Dunk", "Enterrada", "Dunk and Lucia team up.", "Dunk e Lucia se unem.", "lucia"],
  ["breakfast-run", "Breakfast Run", "Corrida do Café", "Jason and Lucia go for waffles.", "Jason e Lucia vão comer waffles.", "both"],
  ["coffee-break", "Coffee Break", "Pausa pro Café", "Jason and Lucia make plans.", "Jason e Lucia fazem planos.", "both"],
  ["afternoon-delight", "Afternoon Delight", "Delícia da Tarde", "Jason and Lucia visit a strip club.", "Jason e Lucia visitam um clube de strip.", "both"],
  ["checking-out", "Checking Out", "Check-out", "Jason and Lucia plan ahead.", "Jason e Lucia planejam o futuro.", "both"]
]);

const ch3 = buildChapter(3, [
  ["welcome-to-vice-city", "Welcome to Vice City", "Bem-vindos a Vice City", "Jason and Lucia meet Dre'Quan.", "Jason e Lucia conhecem Dre'Quan.", "both"],
  ["dealers-choice", "Dealer's Choice", "Escolha do Dealer", "Jason does a drug deal.", "Jason faz uma transação.", "jason"],
  ["meet-the-heders", "Meet the Heders", "Conhecendo os Heders", "Jason and Lucia have a double date.", "Jason e Lucia saem em casal.", "both"],
  ["dubious-provenance", "Dubious Provenance", "Procedência Duvidosa", "Jason and Lucia go to an antique store.", "Jason e Lucia vão a um antiquário.", "both"],
  ["mami-knows-best", "Mami Knows Best", "Mami Sabe o Que Faz", "Lucia meets a family member.", "Lucia encontra um parente.", "lucia"],
  ["south-leonida-real-estate", "South Leonida Real Estate", "Imóveis de South Leonida", "Lucia has a run-in with M7.", "Lucia tem um desentendimento com a M7.", "lucia"],
  ["tyrone", "Tyrone", "Tyrone", "Jason asks Tyrone for work.", "Jason pede trabalho ao Tyrone.", "jason"],
  ["here-kitty-kitty", "Here, Kitty Kitty", "Aqui, Gatinho", "Jason looks for Charles.", "Jason procura o Charles.", "jason"],
  ["car-services", "Car Services", "Serviços Automotivos", "Lucia does another grand theft auto.", "Lucia rouba outro carro.", "lucia"],
  ["top-billing", "Top Billing", "Atração Principal", "Jason, Lucia, and Dre'Quan see a concert.", "Jason, Lucia e Dre'Quan vão a um show.", "both"],
  ["boobie-time", "Boobie Time", "Hora do Boobie", "Jason drives Boobie around.", "Jason leva o Boobie de carro.", "jason"],
  ["first-impressions", "First Impressions", "Primeiras Impressões", "Jason and Lucia meet Raul.", "Jason e Lucia conhecem o Raul.", "both"],
  ["caught-slipping", "Caught Slipping", "Pego de Surpresa", "Jason and Lucia prevent a burglary.", "Jason e Lucia impedem um furto.", "both"],
  ["crosstown-traffic", "Crosstown Traffic", "Trânsito Cruzado", "Lucia tails a gang member.", "Lucia segue um membro de gangue.", "lucia"],
  ["credit-check", "Credit Check", "Análise de Crédito", "Raul invites Jason and Lucia to his base.", "Raul convida Jason e Lucia para a base dele.", "both"],
  ["steal-the-zorruso", "Steal the Zorruso for Randy", "Roube o Zorruso pro Randy", "Jason and Lucia steal a high-end car.", "Jason e Lucia roubam um carro de luxo.", "both"],
  ["sinfrontera-national-bank", "Sinfrontera National Bank", "Sinfrontera National Bank", "Jason and Lucia prep a heist.", "Jason e Lucia preparam um assalto.", "both"],
  ["security-expert", "Security Expert", "Especialista em Segurança", "Jason and Lucia meet Nicole.", "Jason e Lucia conhecem a Nicole.", "both"],
  ["ride-or-die", "Ride or Die", "Juntos Até o Fim", "Jason helps out Dre'Quan.", "Jason dá uma força pro Dre'Quan.", "jason"],
  ["company-property", "Company Property", "Propriedade da Companhia", "Jason and Lucia help with a weapons shipment.", "Jason e Lucia ajudam com um carregamento de armas.", "both"],
  ["the-missing-link", "The Missing Link", "O Elo Perdido", "Lucia goes to a cockfight.", "Lucia vai a uma rinha.", "lucia"],
  ["safe-word", "Safe Word", "Palavra de Segurança", "Lucia learns a new skill.", "Lucia aprende uma habilidade nova.", "lucia"],
  ["cooties", "Cooties", "Cooties", "Lucia makes a music video.", "Lucia grava um clipe.", "lucia"],
  ["bricked-up", "Bricked Up", "Entijolados", "Jason and Lucia do some work for Boobie.", "Jason e Lucia trabalham pro Boobie.", "both"],
  ["hidden-charges", "Hidden Charges", "Cargas Escondidas", "Jason and Lucia do some prep work.", "Jason e Lucia fazem trabalho de preparação.", "both"],
  ["the-cartel-heist", "The Cartel Heist", "O Golpe do Cartel", "Jason and Lucia rob a bank.", "Jason e Lucia assaltam um banco.", "both"]
]);

const ch4 = buildChapter(4, [
  ["ocean-beach", "Ocean Beach", "Ocean Beach", "Jason and Lucia set up shop.", "Jason e Lucia montam a base.", "both"],
  ["another-life", "Another Life", "Outra Vida", "Lucia thinks about her past.", "Lucia pensa no passado.", "lucia"],
  ["company-cars", "Company Cars", "Carros da Empresa", "Jason and Lucia get new wheels.", "Jason e Lucia ganham rodas novas.", "both"],
  ["lawyer-up", "Lawyer Up", "Chama o Advogado", "Jason and Lucia meet a lawyer.", "Jason e Lucia encontram um advogado.", "both"],
  ["party-hard", "Party Hard", "Festa Pesada", "Jason and Lucia run security for a celeb.", "Jason e Lucia fazem segurança de uma celebridade.", "both"],
  ["heavy-lifting", "Heavy Lifting", "Peso Pesado", "Jason and Lucia make a delivery.", "Jason e Lucia fazem uma entrega.", "both"],
  ["photo-shoot", "Photo/Shoot", "Foto/Tiro", "Jason, Lucia, and Dre'Quan do a photoshoot.", "Jason, Lucia e Dre'Quan fazem um ensaio fotográfico.", "both"],
  ["making-gainz", "Making Gainz", "Ganhando Massa", "Lucia gets to know someone.", "Lucia conhece alguém.", "lucia"],
  ["watch-it", "Watch It", "Olho Vivo", "Jason and Dre'Quan meet a club owner.", "Jason e Dre'Quan encontram um dono de clube.", "jason"],
  ["cash-injections", "Cash Injections", "Injeções de Dinheiro", "Lucia helps an associate.", "Lucia ajuda um sócio.", "lucia"],
  ["amateur-hour", "Amateur Hour", "Hora dos Amadores", "Lucia helps Cisco confront a porn director.", "Lucia ajuda Cisco a confrontar um diretor.", "lucia"],
  ["dirty-work", "Dirty Work", "Trabalho Sujo", "Lucia and Jason make new inroads.", "Lucia e Jason abrem novos caminhos.", "both"],
  ["too-much-baggage", "Too Much Baggage", "Bagagem Demais", "Jason does some airport baggage handling.", "Jason trabalha com bagagens no aeroporto.", "jason"],
  ["adventures-in-babysitting", "Adventures in Babysitting", "Aventuras de Babá", "Jason works nightclub security.", "Jason faz segurança de boate.", "jason"],
  ["fresh-evidence", "Fresh Evidence", "Provas Frescas", "Jason and Dre'Quan steal blackmail material.", "Jason e Dre'Quan roubam material de chantagem.", "jason"],
  ["power-play", "Power Play", "Jogo de Poder", "Jason gathers intel.", "Jason coleta informações.", "jason"],
  ["childs-play", "Child's Play", "Brincadeira de Criança", "Jason and Lucia help an acquaintance.", "Jason e Lucia ajudam um conhecido.", "both"],
  ["headliners", "Headliners", "Atrações", "The Dimez perform at VYB.", "Os Dimez se apresentam no VYB.", "both"],
  ["close-surveillance", "Close Surveillance", "Vigilância Fechada", "Jason uses a spy drone.", "Jason usa um drone espião.", "jason"],
  ["delivery-method", "Delivery Method", "Método de Entrega", "Jason goes undercover.", "Jason trabalha disfarçado.", "jason"],
  ["team-building", "Team Building", "Espírito de Equipe", "Lucia proves herself.", "Lucia prova seu valor.", "lucia"],
  ["fully-catered", "Fully Catered", "Buffet Completo", "Jason and Lucia steal a vehicle.", "Jason e Lucia roubam um veículo.", "both"],
  ["vcia-takedown", "VCIA Takedown", "Derrubada na VCIA", "The heist is a go.", "O assalto começa.", "both"],
  ["sunset", "Sunset", "Pôr do Sol", "Jason and Lucia look for answers.", "Jason e Lucia procuram respostas.", "both"],
  ["ch4-m25", "(missão 25)", "(missão 25)", "Redacted for spoilers in the source list.", "Nome omitido por spoiler na fonte.", "both"]
]);

const ch5 = buildChapter(5, [
  ["bird-in-the-hand", "Bird in the Hand", "Pássaro na Mão", "Jason and Lucia boost a ride.", "Jason e Lucia roubam um carro.", "both"],
  ["taking-liberties", "Taking Liberties", "Tomando Liberdades", "A new plan is made.", "Um novo plano nasce.", "both"],
  ["vc-baby", "VC Baby", "VC Baby", "Someone asks for help.", "Alguém pede ajuda.", "both"],
  ["doggie-bag", "Doggie Bag", "Marmita", "A hunt for contraband.", "Uma caça ao contrabando.", "both"],
  ["operation-savage-glory", "Operation Savage Glory", "Operação Glória Selvagem", "A shipment is recovered.", "Um carregamento é recuperado.", "both"],
  ["protective-custody", "Protective Custody", "Custódia Protetiva", "The couple work together.", "O casal trabalha junto.", "both"],
  ["the-end-of-the-road", "The End of the Road", "O Fim da Estrada", "The finale.", "O final.", "both"]
]);
ch5[6].confidence = "community";
ch5[6].sources = [thereplaylabChoices, gtabaseEndings];

const missions = [...ch1, ...ch2, ...ch3, ...ch4, ...ch5];

// Missões secundárias com escolha, fora da lista principal (fonte: gta.guide)
missions.push(
  { id: "m-bad-driver", chapterId: 3, orderIndex: 90, slug: "bad-driver", titlePt: "Motorista Ruim! (Find Felipe)", titleEn: "Bad Driver! (Find Felipe)", summaryPt: "Andrea pede para encontrar Felipe em Millport.", summaryEn: "Andrea asks you to find Felipe in Millport.", character: "both", giver: "Andrea", location: "Millport", isOptional: true, confidence: "confirmed", sources: [gtaGuideChoices] },
  { id: "m-brother-to-brother", chapterId: 3, orderIndex: 91, slug: "brother-to-brother", titlePt: "Irmão pra Irmão", titleEn: "Brother to Brother", summaryPt: "Yago, capotado num carro, pede socorro. Só o Jason começa.", summaryEn: "Yago, trapped in an overturned car, asks for help. Jason only.", character: "jason", giver: "Yago", isOptional: true, confidence: "confirmed", sources: [gtaGuideChoices] }
);

export { chapters, flags, missions };

// ---------- decisões (fontes: thereplaylab, gta.guide, gtabase, pcgamer) ----------
type OptRow = {
  pt: string; en: string;
  cPt?: string; cEn?: string;
  ltPt?: string; ltEn?: string;
  fx?: Record<string, number>;
  unlock?: { m: string; e: "unlocks" | "locks" | "alters"; nPt?: string; nEn?: string }[];
  confidence?: ChoiceOption["confidence"];
};
type DRow = {
  m: string; pPt: string; pEn: string; kind: Decision["kind"]; impact: number;
  opts: OptRow[]; confidence?: Decision["confidence"]; sources?: string[];
};

const decisionDefs: DRow[] = [
  // Capítulo 1
  { m: "lab-fees", pPt: "Como cobrar o balconista?", pEn: "How do you deal with the clerk?", kind: "approach", impact: 2, sources: [thereplaylabChoices], opts: [
    { pt: "Acalmar e ficar com o taco dele", en: "Defuse, then take his bat", cPt: "Melhor pro perfil criminal do Jason.", cEn: "Best for Jason's criminal profile.", fx: { profile_jason: -5 } },
    { pt: "Partir pra cima", en: "Get rough", fx: { profile_jason: 10 } }
  ]},
  { m: "hey-arnold", pPt: "Matar ou poupar o Arnold?", pEn: "Kill or spare Arnold?", kind: "action", impact: 4, sources: [thereplaylabChoices, gtabaseEndings], opts: [
    { pt: "Poupar", en: "Spare him", cPt: "Nada na hora.", cEn: "Nothing right away.", ltPt: "Brian manda mensagem sobre se acertar com ele, junto com $10.000.", ltEn: "Brian texts about patching things up, with $10,000.", fx: { family_savings: 5 }, confidence: "confirmed" },
    { pt: "Matar", en: "Kill him", cPt: "O perfil do Jason vira Hardened.", cEn: "Jason's profile turns Hardened.", fx: { profile_jason: 30 }, confidence: "confirmed" }
  ]},
  { m: "island-dreams", pPt: "Salvar o Dobbs do tubarão?", pEn: "Save Dobbs from the shark?", kind: "action", impact: 2, sources: [thereplaylabChoices, gtabaseEndings], opts: [
    { pt: "Atirar no tubarão com o arpão", en: "Shoot the shark with the harpoon", cPt: "Conta a favor mais tarde.", cEn: "Counts in your favour later.", fx: { relationship: 5 } },
    { pt: "Deixar pra lá", en: "Leave it", cPt: "O pagamento é o mesmo.", cEn: "Pay is the same." }
  ]},
  { m: "coming-home", pPt: "Aceitar a cocaína do Donnie?", pEn: "Take Donnie's cocaine?", kind: "dialogue", impact: 3, sources: [thereplaylabChoices], opts: [
    { pt: "Recusar", en: "Turn it down", fx: { relationship: 10 } },
    { pt: "Aceitar", en: "Take it", cPt: "A relação sofre.", cEn: "The relationship takes a hit.", fx: { relationship: -15 } }
  ]},
  { m: "buck-me", pPt: "Falar do dinheiro guardado ou ficar quieto?", pEn: "Mention the saved cash or say nothing?", kind: "dialogue", impact: 2, sources: [thereplaylabChoices], opts: [
    { pt: "Falar do dinheiro", en: "Mention the saved cash", cPt: "Melhora a relação.", cEn: "Raises the relationship.", fx: { relationship: 10, family_savings: 5 } },
    { pt: "Ficar quieto", en: "Say nothing", cPt: "Sem conta conjunta de qualquer jeito.", cEn: "No joint account either way." }
  ]},
  { m: "down-to-earth", pPt: "Ferir ou matar os contrabandistas?", pEn: "Wound or kill the smugglers?", kind: "action", impact: 2, sources: [thereplaylabChoices], opts: [
    { pt: "Só ferir", en: "Wound them", fx: { profile_jason: -5 } },
    { pt: "Matar", en: "Kill them", cPt: "Só muda o perfil criminal.", cEn: "Only your criminal profile.", fx: { profile_jason: 10, profile_lucia: 10 } }
  ]},
  { m: "day-release", pPt: "Jet ski com o Jason e dar a mão na varanda?", pEn: "Jet ski with Jason, hold his hand?", kind: "action", impact: 3, sources: [thereplaylabChoices, gtabaseEndings], opts: [
    { pt: "Fazer os dois", en: "Do both", cPt: "Cada um melhora a relação.", cEn: "Each one raises the relationship.", fx: { relationship: 20 } },
    { pt: "Pular os dois", en: "Skip both" }
  ]},
  { m: "swamped", pPt: "Contar pra Lucia que o Brian vai se aposentar?", pEn: "Tell Lucia about Brian retiring?", kind: "dialogue", impact: 3, sources: [thereplaylabChoices, gtabaseEndings], opts: [
    { pt: "Contar", en: "Tell her", fx: { relationship: 10 } },
    { pt: "Esconder", en: "Keep quiet", ltPt: "Ela descobre depois e a relação cai.", ltEn: "She finds out later and the relationship takes a hit.", fx: { relationship: -10 } }
  ]},
  { m: "home-sweet-home", pPt: "Como a Lucia escapa?", pEn: "How does Lucia escape?", kind: "approach", impact: 3, sources: [thereplaylabChoices], opts: [
    { pt: "Ligar pro Andy, sem ser vista", en: "Call Andy, stay unseen", ltPt: "Você ganha a Andy's Jacket, que não dá pra conseguir depois.", ltEn: "You get Andy's Jacket, missable afterwards.", fx: {}, unlock: [{ m: "home-sweet-home", e: "unlocks", nPt: "Item único: Andy's Jacket.", nEn: "Unique item: Andy's Jacket." }] },
    { pt: "Sair na mão", en: "Fight your way out", fx: { profile_lucia: 10 } }
  ]},
  // Capítulo 2
  { m: "girls-trip", pPt: "Acalmar ou provocar os Kolts?", pEn: "Defuse or provoke the Kolts?", kind: "dialogue", impact: 2, sources: [thereplaylabChoices], opts: [
    { pt: "Acalmar sempre", en: "Defuse every time", cPt: "Sem briga.", cEn: "No fist fight." },
    { pt: "Provocar", en: "Provoke them", cPt: "Começa uma briga de punhos.", cEn: "Starts a fist fight.", fx: { profile_lucia: 5 } }
  ]},
  { m: "afternoon-delight", pPt: "Ajudar o Mario a dançar?", pEn: "Help Mario dance or refuse?", kind: "action", impact: 2, sources: [thereplaylabChoices], opts: [
    { pt: "Ajudar", en: "Help him", cPt: "O assalto fica mais tranquilo. Mesmo pagamento.", cEn: "A quieter heist. Same pay.", fx: { profile_jason: -5, profile_lucia: -5 } },
    { pt: "Recusar", en: "Refuse" }
  ]},
  // Capítulo 3
  { m: "welcome-to-vice-city", pPt: "Pegar o dinheiro ou recusar?", pEn: "Take the money or refuse?", kind: "dialogue", impact: 1, sources: [thereplaylabChoices], opts: [
    { pt: "Pegar o dinheiro", en: "Take the money", cPt: "Nada muda depois.", cEn: "Nothing later.", fx: { family_savings: 2 } },
    { pt: "Recusar", en: "Refuse", cPt: "Nada muda depois.", cEn: "Nothing later." }
  ]},
  { m: "dealers-choice", pPt: "Vender puro ou batizado?", pEn: "Sell pure or cut?", kind: "approach", impact: 3, sources: [thereplaylabChoices], opts: [
    { pt: "Puro", en: "Pure", cPt: "Negócio limpo.", cEn: "Clean deal." },
    { pt: "Batizado e 'pegar ou largar'", en: "Cut, take it or leave it", cPt: "Começa um tiroteio.", cEn: "Starts a gunfight.", fx: { profile_jason: 15 } }
  ]},
  { m: "dubious-provenance", pPt: "Dar a estátua pro Halifax?", pEn: "Give Halifax the statue?", kind: "dialogue", impact: 4, sources: [thereplaylabChoices], opts: [
    { pt: "Dar a estátua", en: "Give it to him" },
    { pt: "Rejeitar e nunca ligar", en: "Reject him and never call", ltPt: "As partes 2 e 3 dele somem quando o capítulo 3 acaba.", ltEn: "His parts 2 and 3 vanish when Chapter 3 ends.", unlock: [{ m: "dubious-provenance", e: "locks", nPt: "Perde as partes 2 e 3 da linha do Halifax.", nEn: "Loses Halifax's parts 2 and 3." }] }
  ]},
  { m: "here-kitty-kitty", pPt: "Subornar por 20 ou invadir?", pEn: "Bribe for 20 or break in?", kind: "approach", impact: 1, sources: [thereplaylabChoices], opts: [
    { pt: "Subornar", en: "Bribe", cPt: "O caminho rápido até o Charles.", cEn: "The quick way to Charles." },
    { pt: "Invadir", en: "Break in" }
  ]},
  { m: "top-billing", pPt: "Dar fritas, dinheiro ou nada?", pEn: "Give fries, cash or nothing?", kind: "dialogue", impact: 1, sources: [thereplaylabChoices], opts: [
    { pt: "Fritas", en: "Fries", cPt: "Nada duradouro.", cEn: "Nothing lasting." },
    { pt: "Dinheiro", en: "Cash", cPt: "Nada duradouro.", cEn: "Nothing lasting." },
    { pt: "Nada", en: "Nothing", cPt: "Nada duradouro.", cEn: "Nothing lasting." }
  ]},
  { m: "credit-check", pPt: "Máscaras de velhinhos ou de caricatura?", pEn: "Old People or Caricature masks?", kind: "approach", impact: 1, sources: [thereplaylabChoices], opts: [
    { pt: "Velhinhos", en: "Old People", cPt: "As máscaras valem pra todos os trabalhos do Raul.", cEn: "The masks apply to every Raul job." },
    { pt: "Caricatura", en: "Caricature", cPt: "As máscaras valem pra todos os trabalhos do Raul.", cEn: "The masks apply to every Raul job." }
  ]},
  { m: "ride-or-die", pPt: "Pechinchar e mostrar os sapatos?", pEn: "Haggle and show the shoes?", kind: "dialogue", impact: 1, sources: [thereplaylabChoices], opts: [
    { pt: "Pechinchar e mostrar os sapatos", en: "Haggle, show the shoes", cPt: "Economiza 1.580 e 250.", cEn: "Saves 1,580 and 250.", fx: { family_savings: 2 } },
    { pt: "Pagar o preço cheio", en: "Pay full price" }
  ]},
  { m: "company-property", pPt: "Manter a carga inteira?", pEn: "Keep the whole cargo?", kind: "action", impact: 3, sources: [thereplaylabChoices], opts: [
    { pt: "Manter tudo", en: "Keep it all" },
    { pt: "Perder parte da carga", en: "Lose some of it", ltPt: "Menos explosivos em Hidden Charges.", ltEn: "Fewer explosives for Hidden Charges.", unlock: [{ m: "hidden-charges", e: "alters", nPt: "Menos explosivos disponíveis.", nEn: "Fewer explosives available." }] }
  ]},
  { m: "the-missing-link", pPt: "O que fazer com o Monty?", pEn: "What to do with Monty?", kind: "action", impact: 2, sources: [thereplaylabChoices], opts: [
    { pt: "Manter ele vivo", en: "Keep him alive" },
    { pt: "As outras duas opções", en: "Either of the other two", cPt: "Terminam a missão ali.", cEn: "They end the mission.", confidence: "community" }
  ]},
  { m: "safe-word", pPt: "Participar da filmagem ou recusar?", pEn: "Join the shoot or decline?", kind: "dialogue", impact: 3, sources: [thereplaylabChoices, gtabaseEndings], opts: [
    { pt: "Recusar", en: "Decline", fx: { relationship: 10 } },
    { pt: "Participar", en: "Join in", cPt: "A Lucia não fica feliz.", cEn: "Lucia is not happy.", fx: { relationship: -10 } }
  ]},
  { m: "bricked-up", pPt: "Levar os tijolos do Boobie?", pEn: "Take Boobie's bricks?", kind: "action", impact: 2, sources: [thereplaylabChoices], opts: [
    { pt: "Levar", en: "Take them", cPt: "O Boobie paga 3.500 só se você carregá-los pra fora.", cEn: "Boobie pays 3,500 only if you carry them out.", fx: { family_savings: 3 } },
    { pt: "Deixar", en: "Leave them" }
  ]},
  // Capítulo 4
  { m: "company-cars", pPt: "Qual carro pro Jason e qual pra Lucia?", pEn: "Which car for Jason, which for Lucia?", kind: "approach", impact: 1, sources: [gtaGuideChoices], opts: [
    { pt: "Qualquer um — não muda a história", en: "Either — it doesn't affect the story", cPt: "Escolha pelo estilo.", cEn: "Pick for style." }
  ]},
  { m: "making-gainz", pPt: "Aceitar os esteroides?", pEn: "Take the steroids?", kind: "dialogue", impact: 3, sources: [gtaGuideChoices], opts: [
    { pt: "Aceitar", en: "Take them", ltPt: "O corpo da Lucia muda pelo resto do jogo.", ltEn: "Lucia's body changes for the rest of the game.", confidence: "confirmed" },
    { pt: "Recusar", en: "Refuse", cPt: "Ainda não se sabe o que muda.", cEn: "What changes is not known yet.", confidence: "unverified" }
  ]},
  { m: "bad-driver", pPt: "Matar ou poupar o Felipe?", pEn: "Kill or spare Felipe?", kind: "action", impact: 2, sources: [gtaGuideChoices], opts: [
    { pt: "Matar", en: "Kill him", cPt: "A Andrea paga $20.000.", cEn: "Andrea pays $20,000.", fx: { family_savings: 8, profile_jason: 10 } },
    { pt: "Poupar", en: "Spare him", cPt: "Você ganha um Declasse Impaler 1980 (numa tarefa separada).", cEn: "You get a 1980 Declasse Impaler (separate task)." }
  ]},
  { m: "brother-to-brother", pPt: "Salvar o Yago ou deixar?", pEn: "Save Yago or leave him?", kind: "action", impact: 1, sources: [gtaGuideChoices], opts: [
    { pt: "Salvar", en: "Save him", cPt: "O destino é o mesmo; dá pra ficar com o carro dele depois.", cEn: "Same outcome; you can take his car afterwards." },
    { pt: "Deixar", en: "Leave him", cPt: "O destino é o mesmo; dá pra ficar com o carro dele depois.", cEn: "Same outcome; you can take his car afterwards." }
  ]},
  // Capítulo 5 — as duas escolhas que decidem o final
  { m: "vc-baby", pPt: "Ajudar a Mattia ou recusar?", pEn: "Help Mattia or refuse?", kind: "dialogue", impact: 1, sources: [thereplaylabChoices], opts: [
    { pt: "Ajudar", en: "Help", cPt: "Os dois caminhos levam à Operation Savage Glory.", cEn: "Both lead to Operation Savage Glory.", fx: { relationship: 5 } },
    { pt: "Recusar", en: "Refuse" }
  ]},
  { m: "protective-custody", pPt: "Méndez oferece um acordo no telhado da torre. Atirar ou aceitar?", pEn: "Méndez offers a deal on the tower rooftop. Shoot or take it?", kind: "timed", impact: 5, sources: [thereplaylabChoices, gtabaseEndings, pcgamerEndings], opts: [
    { pt: "Atirar (R2/RT assim que aparecer)", en: "Shoot (R2/RT as soon as it appears)", cPt: "A história segue para a ponte.", cEn: "The story goes on to the bridge.", fx: { deal_taken: 0 }, confidence: "confirmed" },
    { pt: "Aceitar o acordo", en: "Take the deal", cPt: "O Méndez passa a perna nos dois — fim de jogo no pântano.", cEn: "Méndez double-crosses them — early ending in the swamp.", fx: { deal_taken: 1 }, confidence: "confirmed" }
  ]},
  { m: "protective-custody", pPt: "(Rota da torre, relação ruim) Jason é baleado. O que a Lucia faz?", pEn: "(Tower route, bad relationship) Jason is shot. What does Lucia do?", kind: "hidden", impact: 5, sources: [gtabaseEndings], opts: [
    { pt: "Defender o Jason", en: "Defend Jason", cPt: "Ela luta e morre ao lado dele.", cEn: "She fights back and dies beside him.", fx: { tower_defend: 1 } },
    { pt: "Ficar no chão", en: "Stay down", cPt: "Jason morre; Lucia sai livre e volta à vida de antes.", cEn: "Jason dies; Lucia walks free, back to her old life.", fx: { tower_defend: 0 } }
  ]},
  { m: "the-end-of-the-road", pPt: "Cercados na ponte: Swim for It ou No Surrender?", pEn: "Trapped on the bridge: Swim for It or No Surrender?", kind: "timed", impact: 5, sources: [thereplaylabChoices, gtabaseEndings, pcgamerEndings], opts: [
    { pt: "Swim for It (e Exit quando aparecer)", en: "Swim for It (then Exit when prompted)", cPt: "O único caminho em que alguém sobrevive.", cEn: "The only way anyone walks away.", fx: { swim: 1 }, confidence: "confirmed" },
    { pt: "No Surrender", en: "No Surrender", cPt: "Os dois morrem juntos no carro.", cEn: "Both die together in the car.", fx: { swim: 0 }, confidence: "confirmed" }
  ]}
];

const decisions: Decision[] = [];
const options: ChoiceOption[] = [];
decisionDefs.forEach((d, di) => {
  const mission = missions.find((m) => m.slug === d.m)!;
  const existing = decisions.filter((x) => x.missionId === mission.id).length;
  const did = `d-${d.m}-${existing + 1}`;
  decisions.push({ id: did, missionId: mission.id, orderIndex: existing + 1, promptPt: d.pPt, promptEn: d.pEn, kind: d.kind, impact: d.impact, confidence: d.confidence ?? "confirmed", sources: d.sources });
  d.opts.forEach((o, oi) => {
    options.push({
      id: `o-${d.m}-${existing + 1}-${oi + 1}`,
      decisionId: did,
      labelPt: o.pt, labelEn: o.en,
      consequencePt: o.cPt, consequenceEn: o.cEn,
      longTermPt: o.ltPt, longTermEn: o.ltEn,
      confidence: o.confidence ?? d.confidence ?? "confirmed",
      sources: d.sources,
      effects: Object.entries(o.fx ?? {}).map(([flagKey, delta]) => ({ flagKey, delta })),
      unlocks: (o.unlock ?? []).map((u) => ({ missionId: `m-${u.m}`, effect: u.e, notePt: u.nPt, noteEn: u.nEn }))
    });
  });
});

// ---------- finais (fonte: gtabase — os 8 finais, torre e ponte) ----------
const endings: Ending[] = [
  { id: "e-mendez-deal", slug: "o-acordo-de-mendez", titlePt: "O Acordo de Méndez (O Pântano)", titleEn: "Méndez's Deal (The Swamp)", descriptionPt: "Aceitar o acordo no telhado com os dois juntos: Méndez passa a perna e eles nem chegam à ponte.", descriptionEn: "Take the deal on the rooftop while still together: Méndez double-crosses them and they never make it to the bridge.", priority: 10, isCanon: false, confidence: "confirmed", sources: [gtabaseEndings], conditions: [{ flagKey: "deal_taken", op: "=", value: 1 }, { flagKey: "relationship", op: ">", value: -50 }] },
  { id: "e-jason-rocco", slug: "jason-foge-com-rocco", titlePt: "Jason Foge com o Rocco", titleEn: "Jason Escapes with Rocco", descriptionPt: "Separados no começo de Protective Custody + acordo aceito, com perfis Professional e pelo menos $500 mil guardados: Lucia se entrega e Jason escapa.", descriptionEn: "Broken up at the start of Protective Custody + deal taken, with Professional profiles and at least $500,000 saved: Lucia hands herself in and Jason gets away.", priority: 15, isCanon: false, confidence: "confirmed", sources: [gtabaseEndings], conditions: [{ flagKey: "deal_taken", op: "=", value: 1 }, { flagKey: "relationship", op: "<=", value: -50 }, { flagKey: "profile_jason", op: "<=", value: 20 }, { flagKey: "profile_lucia", op: "<=", value: 20 }, { flagKey: "family_savings", op: ">=", value: 50 }] },
  { id: "e-defend-jason", slug: "defender-o-jason", titlePt: "Defender o Jason", titleEn: "Defend Jason", descriptionPt: "Rota da torre com a relação ruim: Lucia revida quando Jason é baleado e morre ao lado dele.", descriptionEn: "Tower route with a bad relationship: Lucia fights back when Jason is shot and dies beside him.", priority: 20, isCanon: false, confidence: "confirmed", sources: [gtabaseEndings], conditions: [{ flagKey: "deal_taken", op: "=", value: 0 }, { flagKey: "relationship", op: "<=", value: -20 }, { flagKey: "tower_defend", op: "=", value: 1 }] },
  { id: "e-sacrifice", slug: "o-sacrificio", titlePt: "O Sacrifício", titleEn: "The Sacrifice", descriptionPt: "Rota da torre com a relação ruim: Lucia fica no chão. Jason morre e ela volta à vida de antes.", descriptionEn: "Tower route with a bad relationship: Lucia stays down. Jason dies and she goes back to her old life.", priority: 18, isCanon: false, confidence: "confirmed", sources: [gtabaseEndings], conditions: [{ flagKey: "deal_taken", op: "=", value: 0 }, { flagKey: "relationship", op: "<=", value: -20 }, { flagKey: "tower_defend", op: "=", value: 0 }] },
  { id: "e-no-surrender", slug: "sem-rendicao", titlePt: "Sem Rendição (Bonnie e Clyde)", titleEn: "No Surrender (Bonnie and Clyde)", descriptionPt: "Escolher No Surrender na ponte: os dois morrem juntos no carro. A família da Lucia cria o filho, Tomás.", descriptionEn: "Choose No Surrender on the bridge: they die together in the car. Lucia's family raises their son, Tomás.", priority: 25, isCanon: false, confidence: "confirmed", sources: [gtabaseEndings], conditions: [{ flagKey: "deal_taken", op: "=", value: 0 }, { flagKey: "swim", op: "=", value: 0 }, { flagKey: "relationship", op: ">", value: -20 }] },
  { id: "e-failed-escape", slug: "fuga-frustrada", titlePt: "Fuga Frustrada", titleEn: "Failed Escape", descriptionPt: "Swim for It com perfil Violent, Psycho ou Irredeemable e o prompt de Exit expirado: Jason sai do carro armado e a polícia mata os dois.", descriptionEn: "Swim for It with a Violent, Psycho or Irredeemable profile and the Exit prompt missed: Jason steps out still holding his gun and the police kill them both.", priority: 60, isCanon: false, confidence: "confirmed", sources: [gtabaseEndings], conditions: [{ flagKey: "swim", op: "=", value: 1 }, { flagKey: "profile_jason", op: ">=", value: 60 }] },
  { id: "e-jason-fall", slug: "jason-leva-a-culpa", titlePt: "Jason Leva a Culpa", titleEn: "Jason Takes the Fall", descriptionPt: "Swim for It com a relação no máximo, mas sem os $2 milhões: Lucia escapa e cria o Tomás enquanto Jason vai preso.", descriptionEn: "Swim for It with a maxed relationship but under $2,000,000: Lucia gets away and raises Tomás while Jason goes to prison.", priority: 45, isCanon: false, confidence: "confirmed", sources: [gtabaseEndings], conditions: [{ flagKey: "swim", op: "=", value: 1 }, { flagKey: "relationship", op: ">=", value: 80 }, { flagKey: "family_savings", op: "<", value: 100 }] },
  { id: "e-two-years", slug: "dois-anos-depois", titlePt: "Dois Anos Depois", titleEn: "Two Years Later", descriptionPt: "Swim for It com a relação no máximo, $2 milhões guardados e os dois perfis Professional: Lucia compra a saída do Jason da prisão e a família parte junta.", descriptionEn: "Swim for It with a maxed relationship, $2,000,000 saved and both profiles Professional: Lucia buys Jason's way out of prison and the family drives off together.", priority: 50, isCanon: true, confidence: "confirmed", sources: [gtabaseEndings, pcgamerEndings], conditions: [{ flagKey: "swim", op: "=", value: 1 }, { flagKey: "relationship", op: ">=", value: 80 }, { flagKey: "family_savings", op: ">=", value: 100 }, { flagKey: "profile_jason", op: "<=", value: 20 }, { flagKey: "profile_lucia", op: "<=", value: 20 }] }
];

export const campaign: Campaign = { chapters, missions, flags, decisions, options, endings };
