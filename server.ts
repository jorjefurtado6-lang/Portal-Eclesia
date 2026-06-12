/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { Parish, NewsArticle, AdSpot, AsaasSubscription, AsaasPayment } from './src/types';

dotenv.config();

const app = express();
app.use(express.json());
const PORT = 3000;

// Initialize Gemini API safely
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim() !== '') {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error("Erro ao inicializar o cliente do Google Gen AI:", err);
  }
}

// Global In-Memory Database State
let parishesList: Parish[] = [
  {
    id: "d1",
    name: "Arquidiocese de São Paulo",
    type: "diocese",
    city: "São Paulo",
    state: "SP",
    address: "Praça da Sé, s/n - Sé",
    phone: "(11) 3188-4100",
    email: "contato@arquisp.org.br",
    lat: -23.5505,
    lng: -46.6333,
    massTimes: ["Dom: 09:00, 11:00, 17:00", "Sáb: 16:00"],
    confessionTimes: ["Ter à Sex: 09:00 - 12:00, 14:00 - 17:00"],
    events: [
      { id: "e1", title: "Encontro Diocesano de Jovens", date: "2026-06-21", time: "14:00", description: "Encontro anual de espiritualidade e formação para os jovens da diocese." },
      { id: "e2", title: "Festa de São Pedro e São Paulo", date: "2026-06-29", time: "18:00", description: "Celebração solene com a presença do Cardeal Arcebispo." }
    ],
    subscriptionActive: true,
    subscriptionTier: "premium",
    premiumBannerUrl: "https://images.unsplash.com/photo-1548625361-155deee223d0?auto=format&fit=crop&q=80&w=1200",
    about: "A Arquidiocese de São Paulo é uma circunscrição eclesiástica da Igreja Católica no Brasil, erigida em 1745. É uma das maiores arquidioceses do país.",
    pastor: "Cardeal Dom Odilo Pedro Scherer",
    bishop: "Cardeal Dom Odilo Pedro Scherer",
    siteUrl: "https://www.arquisp.org.br",
    socialNetworks: {
      facebook: "https://facebook.com/arquidiocesesp",
      instagram: "https://instagram.com/arquidiocesesp",
      youtube: "https://youtube.com/arquidiocesesp"
    }
  },
  {
    id: "d2",
    name: "Arquidiocese do Rio de Janeiro",
    type: "diocese",
    city: "Rio de Janeiro",
    state: "RJ",
    address: "Av. Chile, 244 - Centro",
    phone: "(21) 3916-3200",
    email: "imprensa@arquidiocese.org.br",
    lat: -22.9068,
    lng: -43.1729,
    massTimes: ["Dom: 08:00, 10:00, 18:00", "Ter à Sex: 17:00"],
    confessionTimes: ["Seg à Sex: 10:00 - 12:00, 15:00 - 18:00"],
    events: [
      { id: "e3", title: "Caminhada da Família", date: "2026-07-05", time: "08:00", description: "Caminhada pacífica em prol das famílias católicas e caridade." }
    ],
    subscriptionActive: true,
    subscriptionTier: "premium",
    premiumBannerUrl: "https://images.unsplash.com/photo-1544085311-11a028465b03?auto=format&fit=crop&q=80&w=1200",
    about: "A Arquidiocese de São Sebastião do Rio de Janeiro compreende o território do município do Rio de Janeiro. Fundada em 1575.",
    pastor: "Cardeal Dom Orani João Tempesta",
    bishop: "Cardeal Dom Orani João Tempesta",
    siteUrl: "https://www.arquidiocese.org.br",
    socialNetworks: {
      facebook: "https://facebook.com/arqrio",
      instagram: "https://instagram.com/arqrio"
    }
  },
  {
    id: "p1",
    name: "Paróquia Nossa Senhora da Consolação",
    type: "paroquia",
    dioceseId: "d1",
    dioceseName: "Arquidiocese de São Paulo",
    parentName: "Arquidiocese de São Paulo",
    city: "São Paulo",
    state: "SP",
    address: "Rua da Consolação, 585 - Consolação",
    phone: "(11) 3256-5356",
    email: "secretaria@consolacao.org.br",
    lat: -23.5489,
    lng: -46.6483,
    massTimes: ["Dom: 08:30, 10:00, 12:00, 18:00", "Ter à Sex: 07:30, 12:00", "Sáb: 17:00"],
    confessionTimes: ["Ter: 09:00 - 11:30", "Sexta: 14:00 - 17:00"],
    events: [
      { id: "e4", title: "Bazar de Inverno da Paróquia", date: "2026-06-18", time: "09:00", description: "Venda de roupas de frio, doces e pastelaria em prol das obras assistenciais." },
      { id: "e5", title: "Curso de Preparação para o Matrimônio", date: "2026-06-27", time: "08:30", description: "Formação integral para noivos." }
    ],
    subscriptionActive: true,
    subscriptionTier: "premium",
    premiumBannerUrl: "https://images.unsplash.com/photo-1515516969-d4008cc6241a?auto=format&fit=crop&q=80&w=1200",
    about: "A Paróquia da Consolação é um marco histórico e espiritual no coração de São Paulo, conhecida por suas marcantes pinturas sacras e ações sociais.",
    pastor: "Padre José Carlos de Freitas",
    patronSaint: "Nossa Senhora da Consolação",
    whatsapp: "(11) 98765-4321",
    siteUrl: "https://consolacao.org.br",
    socialNetworks: {
      facebook: "https://facebook.com/consolacaosp",
      instagram: "https://instagram.com/consolacaosp"
    }
  },
  {
    id: "p2",
    name: "Catedral Metropolitana de São Sebastião",
    type: "paroquia",
    dioceseId: "d2",
    dioceseName: "Arquidiocese do Rio de Janeiro",
    parentName: "Arquidiocese do Rio de Janeiro",
    city: "Rio de Janeiro",
    state: "RJ",
    address: "Av. Chile, 245 - Centro",
    phone: "(21) 2240-2669",
    email: "catedral@arquidiocese.org.br",
    lat: -22.9112,
    lng: -43.1805,
    massTimes: ["Dom: 09:00, 11:00, 17:30", "Seg à Sex: 11:00"],
    confessionTimes: ["Quarta: 14:00 - 16:00", "Sábado: 09:00 - 11:00"],
    events: [
      { id: "e6", title: "Concerto de Órgão de Tubos", date: "2026-06-25", time: "19:30", description: "Apresentação instrumental de música sacra clássica aberta ao público." }
    ],
    subscriptionActive: true,
    subscriptionTier: "premium",
    premiumBannerUrl: "https://images.unsplash.com/photo-1478147427282-58a87a120781?auto=format&fit=crop&q=80&w=1200",
    about: "Famosa por sua arquitetura moderna em formato cônico e vitrais imensos que sobem até o teto em forma de cruz.",
    pastor: "Monsenhor Joel Portella Amado",
    patronSaint: "São Sebastião",
    whatsapp: "(21) 99888-7766",
    siteUrl: "https://catedral.rio",
    socialNetworks: {
      facebook: "https://facebook.com/catedralrio",
      instagram: "https://instagram.com/catedralrio"
    }
  },
  {
    id: "p3",
    name: "Paróquia Nossa Senhora da Penha de Franca",
    type: "paroquia",
    dioceseId: "d1",
    dioceseName: "Arquidiocese de São Paulo",
    parentName: "Arquidiocese de São Paulo",
    city: "São Paulo",
    state: "SP",
    address: "Praça Nossa Senhora da Penha, s/n - Penha",
    phone: "(11) 2295-4462",
    email: "secretaria@basilicadapenha.org.br",
    lat: -23.5244,
    lng: -46.5492,
    massTimes: ["Dom: 07:00, 09:00, 11:00, 18:00"],
    confessionTimes: ["Quinta: 15:00 - 17:00"],
    events: [],
    subscriptionActive: false,
    subscriptionTier: "free",
    about: "Antiga igreja dedicada a Nossa Senhora da Penha, coroada como Basílica Menor em virtude de sua importância histórica no leste paulistano.",
    pastor: "Padre Edmilson da Silva",
    patronSaint: "Nossa Senhora da Penha",
    whatsapp: "(11) 97777-6655",
    siteUrl: "https://basilicadapenha.org.br",
    socialNetworks: {
      instagram: "https://instagram.com/basilicadapenha"
    }
  },
  {
    id: "com1",
    name: "Comunidade São Judas Tadeu",
    type: "comunidade",
    dioceseId: "d1",
    dioceseName: "Arquidiocese de São Paulo",
    parentName: "Paróquia Nossa Senhora da Consolação",
    city: "São Paulo",
    state: "SP",
    address: "Rua Marquês de Itu, 320 - Vila Buarque",
    phone: "(11) 3256-5356",
    email: "saojudas@consolacao.org.br",
    lat: -23.5435,
    lng: -46.6499,
    massTimes: ["Dom: 16:30", "Qua: 19:30"],
    confessionTimes: ["Quarta: 18:30 - 19:15"],
    events: [],
    subscriptionActive: false,
    subscriptionTier: "free",
    about: "Pequena comunidade vinculada à Paróquia da Consolação, dedicada ao Santo das causas impossíveis.",
    pastor: "Padre José Carlos de Freitas",
    patronSaint: "São Judas Tadeu",
    whatsapp: "(11) 3256-5356"
  }
];

let newsList: NewsArticle[] = [
  {
    id: "n1",
    title: "Papa Francisco anuncia Ano Jubilar da Misericórdia e Solidariedade",
    subtitle: "Iniciativa convida dioceses do mundo inteiro a fortalecer vínculos comunitários e acolher desabrigados.",
    content: "O Papa Francisco emitiu hoje uma carta apostólica estabelecendo novas diretrizes para o Ano Jubilar. Sua Santidade estimulou as dioceses, especialmente na América Latina, a abrirem espaços ociosos em paróquias para dar pouso a necessitados. No Brasil, a CNBB elogiou a determinação e planeja um sínodo de mobilização especial para organizar o apoio comunitário coordenado pelas paróquias locais.",
    author: "Dom Odilio Pedro Scherer",
    category: "noticias",
    dioceseId: "d1",
    tags: ["Papa Francisco", "Jubileu", "Solidariedade", "Vaticano"],
    date: "2026-06-11",
    views: 1240,
    clicks: 450,
    approved: true,
    imagePlaceholderColor: "bg-red-900",
    imageUrl: "https://images.unsplash.com/photo-1548625361-155deee223d0?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "n2",
    title: "Restauro Histórico das Telas Sacras na Paróquia da Consolação",
    subtitle: "Especialistas usam tecnologias avançadas para recuperar afrescos do início do século XX.",
    content: "O restauro das famosas pinturas presentes em toda a abóbada da Paróquia da Consolação entrou em sua fase crucial. A equipe de restauradores começou a limpeza do teto do altar-mor, desvelando detalhes originais cobertos por décadas de fuligem. A comunidade paroquial está se organizando em mutirões de arrecadação de doações para garantir a estabilização financeira do projeto histórico até dezembro.",
    author: "Padre José Carlos",
    category: "paroquial",
    dioceseId: "d1",
    parishId: "p1",
    tags: ["Artes", "Consolação", "Patrimônio", "Restauro"],
    date: "2026-06-10",
    views: 742,
    clicks: 198,
    approved: true,
    imagePlaceholderColor: "bg-amber-800",
    imageUrl: "https://images.unsplash.com/photo-1515516969-d4008cc6241a?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "n3",
    title: "A Importância Teológica do Tempo Comum na Liturgia",
    subtitle: "Breve estudo sobre as cores verdes, o ritmo ordinário do crescimento e a santificação prática diária.",
    content: "Ao contrário do que o nome sugere, o 'Tempo Comum' não é desprovido de valor extraordinário. Trata-se de um mistério litúrgico profundo que celebra a caminhada gradual dos discípulos com Cristo através de Seu ministério diário. O verde litúrgico simboliza esperança viva e perseverança espiritual na rotina comum das nossas vidas paroquiais.",
    author: "Professor de Teologia Lucas Sales",
    category: "doutrina",
    tags: ["Teologia", "Liturgia", "Tempo Comum", "Formação"],
    date: "2026-06-08",
    views: 890,
    clicks: 340,
    approved: true,
    imagePlaceholderColor: "bg-emerald-900",
    imageUrl: "https://images.unsplash.com/photo-1478147427282-58a87a120781?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "n4",
    title: "Draft: Novo Lar dos Seminaristas na Diocese",
    subtitle: "Reflexão sobre a formação sacerdotal contemporânea e propostas de novos alojamentos comunitários.",
    content: "Este é um artigo em rascunho produzido por um redator diocesano para debate. Discute as necessidades estruturais das casas de formação comunitária da região. Com o aumento de vocações sacerdotais locais nos últimos três anos, faz-se urgente reformar a ala de hospedagem leste e equipar salas de estudo com computadores para as aulas teológicas universitárias.",
    author: "Redator Diocesano Guilherme Silva",
    category: "diocesano",
    dioceseId: "d1",
    tags: ["Vocação", "Seminário", "Estudos"],
    date: "2026-06-12",
    views: 12,
    clicks: 2,
    approved: false, // Draft! Needs approval.
    imagePlaceholderColor: "bg-slate-700",
    imageUrl: "https://images.unsplash.com/photo-1544085311-11a028465b03?auto=format&fit=crop&q=80&w=800"
  }
];

let adSpotsList: AdSpot[] = [
  {
    id: "ad1",
    title: "Livraria Vozes - Descontos Especiais de Corpus Christi",
    position: "national_top",
    companyName: "Livraria e Editora Vozes",
    imageUrl: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600",
    linkUrl: "https://www.vozes.com.br",
    views: 2310,
    clicks: 432,
    status: "active"
  },
  {
    id: "ad2",
    title: "Artigos Religiosos Coração de Maria - São Paulo",
    position: "regional_sidebar",
    dioceseId: "d1",
    companyName: "Coração de Maria LTDA",
    imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600",
    linkUrl: "https://www.coracaodemaria.com.br",
    views: 1200,
    clicks: 180,
    status: "active"
  },
  {
    id: "ad3",
    title: "Doações para a Reforma da Basílica da Penha",
    position: "parish_footer",
    parishId: "p3",
    companyName: "Comissão Organizadora Basílica Penha",
    imageUrl: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=600",
    linkUrl: "#",
    views: 450,
    clicks: 89,
    status: "active"
  }
];

let subscriptionsList: AsaasSubscription[] = [
  {
    id: "sub_1",
    parishId: "p1",
    parishName: "Paróquia Nossa Senhora da Consolação",
    status: "ACTIVE",
    value: 150.00,
    cycle: "MENSAL",
    paymentMethod: "CREDIT_CARD",
    startDate: "2026-01-15",
    nextDueDate: "2026-07-15",
    payments: [
      { id: "pay_1", value: 150.00, paymentMethod: "CREDIT_CARD", status: "CONFIRMED", date: "2026-05-15" },
      { id: "pay_2", value: 150.00, paymentMethod: "CREDIT_CARD", status: "CONFIRMED", date: "2026-06-15" }
    ]
  },
  {
    id: "sub_2",
    parishId: "d1",
    parishName: "Arquidiocese de São Paulo",
    status: "ACTIVE",
    value: 490.00,
    cycle: "MENSAL",
    paymentMethod: "PIX",
    startDate: "2026-02-10",
    nextDueDate: "2026-07-10",
    payments: [
      { id: "pay_3", value: 490.00, paymentMethod: "PIX", status: "CONFIRMED", date: "2026-05-10" },
      { id: "pay_4", value: 490.00, paymentMethod: "PIX", status: "CONFIRMED", date: "2026-06-10" }
    ]
  },
  {
    id: "sub_3",
    parishId: "d2",
    parishName: "Arquidiocese do Rio de Janeiro",
    status: "ACTIVE",
    value: 490.00,
    cycle: "ANUAL",
    paymentMethod: "BOLETO",
    startDate: "2025-10-01",
    nextDueDate: "2026-10-01",
    payments: [
      { id: "pay_5", value: 2900.00, paymentMethod: "BOLETO", status: "CONFIRMED", date: "2025-10-01" }
    ]
  },
  {
    id: "sub_4",
    parishId: "p2",
    parishName: "Catedral Metropolitana de São Sebastião",
    status: "ACTIVE",
    value: 150.00,
    cycle: "MENSAL",
    paymentMethod: "PIX",
    startDate: "2026-05-20",
    nextDueDate: "2026-06-20",
    payments: [
      { id: "pay_6", value: 150.00, paymentMethod: "PIX", status: "CONFIRMED", date: "2026-05-20" }
    ]
  }
];

// Helper: distance between two lat/lng coordinates (Simple Haversine)
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// REST API Endpoints

// 1. Liturgia Diária e Santo do Dia (Automated via Gemini or fallback)
app.get('/api/liturgia-santo', async (req, res) => {
  const dateStr = (req.query.date as string) || new Date().toISOString().split('T')[0];

  // Try-catch block for Gemini invocation
  if (ai) {
    try {
      const prompt = `Você é um assessor teológico católico erudito. Gere as informações litúrgicas católicas para o dia correspondente à data fornecida: ${dateStr}. 
Preencha a Liturgia Diária com o Evangelho da data e o Santo homenageado nesta data da tradição católica.
Seja reverente e teologicamente preciso, escrevendo em português brasileiro impecável.
Forneça a resposta estritamente em formato JSON correspondente ao seguinte esquema:
{
  "santoNome": "Nome do Santo do Dia correspondente",
  "santoBiografia": "Biografia curta, envolvente e inspiradora sobre a vida deste santo em 3 a 4 sentenças.",
  "liturgiaEvangelhoRef": "Referência bíblica precisa do Evangelho do Dia (ex: Lc 12, 1-5 ou Jo 3, 16-21)",
  "liturgiaEvangelhoTexto": "Texto completo ou trecho central do Evangelho do Dia",
  "liturgiaReflexao": "Breve reflexão teológica (3 a 4 sentenças) que nos convida à conversão com base em lições desse Evangelho."
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              santoNome: { type: Type.STRING },
              santoBiografia: { type: Type.STRING },
              liturgiaEvangelhoRef: { type: Type.STRING },
              liturgiaEvangelhoTexto: { type: Type.STRING },
              liturgiaReflexao: { type: Type.STRING },
            },
            required: ["santoNome", "santoBiografia", "liturgiaEvangelhoRef", "liturgiaEvangelhoTexto", "liturgiaReflexao"]
          }
        }
      });

      if (response && response.text) {
        const result = JSON.parse(response.text.trim());
        return res.json({
          ...result,
          source: 'Gemini AI API (' + dateStr + ')'
        });
      }
    } catch (err) {
      console.error("Falha ao recuperar dados da liturgia via Gemini:", err);
    }
  }

  // Backup Solid Fallback Offline
  // We customize based on day of week or simple dates to make it dynamic even without API Key!
  const dateObj = new Date(dateStr + "T00:00:00");
  const dayOfWeek = dateObj.getDay();

  const fallbacks: Record<number, any> = {
    0: {
      santoNome: "Santo Antônio de Pádua",
      santoBiografia: "Doutor da Igreja, nascido em Lisboa, dedicou sua vida a pregar as Escrituras com profunda erudição e caridade. É conhecido mundialmente pelo seu amor aos mais pobres e por levar multidões de volta ao seio da fé católica.",
      liturgiaEvangelhoRef: "Lc 10, 1-9",
      liturgiaEvangelhoTexto: "Naquele tempo, o Senhor escolheu outros setenta e dois discípulos e enviou-os dois a dois, adiante de si, para todas as cidades e lugares aonde ele próprio devia ir. E dizia-lhes: 'A colheita é grande, mas os trabalhadores são poucos.'",
      liturgiaReflexao: "No domingo, celebramos o enviomissionário de toda a Igreja. Jesus nos recorda que fomos batizados para ser sal da terra e luz do mundo, exercitando a caridade em nossa paróquia local."
    },
    1: {
      santoNome: "São Bonifácio",
      santoBiografia: "Conhecido como o apóstolo da Germânia, São Bonifácio foi um monge beneditino inglês que evangelizou as tribos germânicas com enorme coragem espiritual, reformando as estruturas eclesiásticas com fidelidade a Roma antes de sofrer o martírio.",
      liturgiaEvangelhoRef: "Mt 5, 1-12",
      liturgiaEvangelhoTexto: "Vendo aquelas multidões, Jesus subiu à montanha. Sentou-se e os seus discípulos aproximaram-se dele. Então abriu a boca e começou a ensinar-lhes, dizendo: 'Bem-aventurados os pobres em espírito, porque deles é o Reino dos Céus.'",
      liturgiaReflexao: "As bem-aventuranças desenham o perfil do verdadeiro cristão. Elas nos mostram que a santidade é um caminho estreito, mas percorrido com alegria diante das promessas divinas."
    },
    2: {
      santoNome: "Santo Irineu de Lyon",
      santoBiografia: "Bispo de Lyon, no século II, foi um dos grandes defensores da teologia cristã contra o gnosticismo. Ele ensinou que 'a glória de Deus é o ser humano plenamente vivo', destacando a unidade das escrituras e a tradição apostólica.",
      liturgiaEvangelhoRef: "Mt 7, 21-29",
      liturgiaEvangelhoTexto: "Disse Jesus aos seus discípulos: 'Nem todo aquele que me diz: Senhor, Senhor, entrará no Reino dos Céus, mas aquele que faz a vontade de meu Pai que está nos Céus.'",
      liturgiaReflexao: "Ouvir a Palavra não basta; a fé exige cimentar as ações cotidianas na rocha firme das virtudes e da justiça social."
    },
    3: {
      santoNome: "São João Batista",
      santoBiografia: "O Precursor do Messias, que clamou no deserto exortando à conversão e batizando o Cristo nas águas do Jordão. Sua humildade em proclamar 'convém que Ele cresça e eu diminua' serve como modelo supremo de vocação.",
      liturgiaEvangelhoRef: "Lc 1, 57-66.80",
      liturgiaEvangelhoTexto: "Completou-se para Isabel o tempo de dar à luz e ela teve um filho. Os vizinhos e parentes ouviram dizer que o Senhor tinha demonstrado sua grande misericórdia para com ela, e congratulavam-se com ela.",
      liturgiaReflexao: "João Batista aponta-nos a necessidade de limpar as veredas das nossas vidas, liberando nossos corações do egoísmo de forma a dar total passagem às ações misericordiosas de Jesus."
    },
    4: {
      santoNome: "São Pedro e São Paulo",
      santoBiografia: "As duas grandes colunas da Igreja nascente. Pedro, o pescador da Galileia escolhido como rocha da unidade litúrgica; Paulo, o apóstolo dos gentios que consumou sua vida desbravando novos horizontes e escrevendo às comunidades.",
      liturgiaEvangelhoRef: "Mt 16, 13-19",
      liturgiaEvangelhoTexto: "Disse-lhes Jesus: 'E vós, quem dizeis que eu sou?' Simão Pedro respondeu: 'Tu és o Messias, o Filho do Deus vivo.' Jesus respondeu-lhe: 'Feliz és tu, Simão, filho de Jonas... E eu te digo que tu és Pedro, e sobre esta pedra edificarei a minha Igreja.'",
      liturgiaReflexao: "Esta profissão de fé de Pedro sustenta a própria unidade da nossa fé nacional. Recorda-nos da obediência caridosa que preserva a integridade evangélica."
    },
    5: {
      santoNome: "Santa Clara de Assis",
      santoBiografia: "Nascida na nobreza de Assis, abandonou riquezas mundanas para seguir o ideal franciscano de extrema pobreza. Fundadora das Clarissas, defendeu fervorosamente o privilégio da pobreza diante do papado e salvou seu convento pela adoração eucarística.",
      liturgiaEvangelhoRef: "Mt 6, 24-34",
      liturgiaEvangelhoTexto: "Disse Jesus: 'Não vos preocupeis com o vosso amanhã, pois o amanhã se preocupará consigo mesmo. A cada dia basta o seu próprio afã. Buscai em primeiro lugar o Reino de Deus e a sua justiça, e todas estas coisas vos serão dadas por acréscimo.'",
      liturgiaReflexao: "A providência divina é o ancoradouro dos humildes. Santa Clara nos convida a despojar as ansiedades materiais e confiar no olhar paterno do Altíssimo."
    },
    6: {
      santoNome: "São Bento de Núrsia",
      santoBiografia: "Patriarca do monaquismo ocidental e padroeiro da Europa. Pai da regra monástica do 'Ora et Labora' (Reza e Trabalha), fundou o célebre Mosteiro de Monte Cassino, estabelecendo um farol de espiritualidade e saber clássico durante a Idade das Trevas.",
      liturgiaEvangelhoRef: "Mt 11, 25-30",
      liturgiaEvangelhoTexto: "Jesus tomou a palavra e disse: 'Eu te gabo, Pai, Senhor do Céu e da Terra, porque escondeste estas coisas aos sábios e entendidos e as revelaste aos pequeninos. Vinde a mim todos os que andais cansados e oprimidos e eu vos aliviarei.'",
      liturgiaReflexao: "O ensinamento beneditino conjuga a contemplação amorosa e a disciplina pacífica do trabalho diário. É na simplicidade que a sabedoria divina se estabelece."
    }
  };

  const selectedFallback = fallbacks[dayOfWeek] || fallbacks[0];
  res.json({
    ...selectedFallback,
    source: 'Fallback Local Integrado (Configure sua chave GEMINI_API_KEY no painel de Secrets para ativar IA dinâmica)'
  });
});

// 2. Parishes Directory Endpoints
app.get('/api/parishes', (req, res) => {
  const { query, type, dioceseId, lat, lng, maxDistance } = req.query;
  let results = [...parishesList];

  if (query) {
    const q = (query as string).toLowerCase().trim();
    results = results.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.state.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q) ||
      (p.patronSaint && p.patronSaint.toLowerCase().includes(q))
    );
  }

  if (type) {
    results = results.filter(p => p.type === type);
  }

  if (dioceseId) {
    results = results.filter(p => p.dioceseId === dioceseId || p.id === dioceseId);
  }

  // Geolocation simulated distance sorting
  if (lat && lng) {
    const userLat = parseFloat(lat as string);
    const userLng = parseFloat(lng as string);

    // Calculate simulated distances
    const withDistance = results.map(p => {
      const dist = getDistance(userLat, userLng, p.lat, p.lng);
      return { ...p, distanceKm: parseFloat(dist.toFixed(2)) };
    });

    if (maxDistance) {
      const maxD = parseFloat(maxDistance as string);
      results = withDistance.filter(p => p.distanceKm <= maxD);
    } else {
      results = withDistance;
    }

    // Sort by near distance
    (results as any[]).sort((a, b) => a.distanceKm - b.distanceKm);
  }

  res.json(results);
});

// Create replacement parish/com/sem
app.post('/api/parishes', (req, res) => {
  const data = req.body;
  if (!data.name || !data.type || !data.city || !data.state) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const newParish: Parish = {
    id: "p_" + Date.now().toString(),
    name: data.name,
    type: data.type,
    dioceseId: data.dioceseId || undefined,
    dioceseName: data.dioceseName || undefined,
    parentName: data.parentName || undefined,
    address: data.address || "Endereço não informado",
    city: data.city,
    state: data.state,
    phone: data.phone || "",
    email: data.email || "",
    lat: data.lat ? parseFloat(data.lat) : -23.5 + (Math.random() - 0.5) * 0.2,
    lng: data.lng ? parseFloat(data.lng) : -46.6 + (Math.random() - 0.5) * 0.2,
    massTimes: data.massTimes || [],
    events: [],
    subscriptionActive: data.subscriptionActive || false,
    subscriptionTier: data.subscriptionTier || 'free',
    premiumBannerUrl: data.premiumBannerUrl || undefined,
    about: data.about || "",
    pastor: data.pastor || "",
    patronSaint: data.patronSaint || "",
    whatsapp: data.whatsapp || "",
    siteUrl: data.siteUrl || "",
    bishop: data.bishop || "",
    socialNetworks: data.socialNetworks || undefined,
    confessionTimes: data.confessionTimes || []
  };

  parishesList.push(newParish);

  // If subscription was enabled, automatically generate Asaas subscription billing mock
  if (newParish.subscriptionActive) {
    const newSub: AsaasSubscription = {
      id: "sub_" + Date.now().toString(),
      parishId: newParish.id,
      parishName: newParish.name,
      status: "ACTIVE",
      value: newParish.subscriptionTier === 'premium' ? 150.00 : 0,
      cycle: "MENSAL",
      paymentMethod: "PIX",
      startDate: new Date().toISOString().split('T')[0],
      nextDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      payments: [
        { id: "pay_" + Date.now().toString(), value: 150.00, paymentMethod: "PIX", status: "CONFIRMED", date: new Date().toISOString().split('T')[0], pixQrCode: "00020126360014br.gov.bcb.pix0114testpixcopykey5204000053039865406150.005802BR5915PortalEcclesia6009Sao Paulo62070503***6304CA1F" }
      ]
    };
    subscriptionsList.push(newSub);
  }

  res.json({ success: true, parish: newParish });
});

// Edit parish details
app.put('/api/parishes/:id', (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  const idx = parishesList.findIndex(p => p.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: "Parish not found" });
  }

  parishesList[idx] = {
    ...parishesList[idx],
    ...updateData
  };

  res.json({ success: true, parishes: parishesList[idx] });
});

// Create parish Mass Times
app.post('/api/parishes/:id/mass', (req, res) => {
  const { id } = req.params;
  const { massTime } = req.body;
  const parish = parishesList.find(p => p.id === id);

  if (!parish) return res.status(404).json({ error: "Parish not found" });
  if (massTime) {
    parish.massTimes.push(massTime);
  }
  res.json({ success: true, massTimes: parish.massTimes });
});

// Delete parish Mass Time
app.delete('/api/parishes/:id/mass', (req, res) => {
  const { id } = req.params;
  const { index } = req.query;
  const parish = parishesList.find(p => p.id === id);

  if (!parish) return res.status(404).json({ error: "Parish not found" });
  const idx = parseInt(index as string);
  if (!isNaN(idx) && idx >= 0 && idx < parish.massTimes.length) {
    parish.massTimes.splice(idx, 1);
  }
  res.json({ success: true, massTimes: parish.massTimes });
});

// Create local Parish Event
app.post('/api/parishes/:id/events', (req, res) => {
  const { id } = req.params;
  const { title, date, time, description } = req.body;
  const parish = parishesList.find(p => p.id === id);

  if (!parish) return res.status(404).json({ error: "Parish not found" });

  // Auto-blocking based on subscription status under the Asaas guidelines
  if (parish.subscriptionTier !== 'premium' || !parish.subscriptionActive) {
    return res.status(403).json({ 
      error: "Publicação Bloqueada! Esta paróquia está com plano Gratuito ou com faturamento inadimplente no Asaas. Por favor, regularize a assinatura na página 'Moeda / Asaas Billing'." 
    });
  }

  const newEvt = {
    id: "evt_" + Date.now().toString(),
    title: title || "Evento Sem Título",
    date: date || new Date().toISOString().split('T')[0],
    time: time || "00:00",
    description: description || ""
  };
  parish.events.push(newEvt);
  res.json({ success: true, events: parish.events });
});


// 3. News Articles Endpoints
app.get('/api/news', (req, res) => {
  const { category, dioceseId, parishId, approved } = req.query;
  let results = [...newsList];

  if (category) {
    results = results.filter(a => a.category === category);
  }
  if (dioceseId) {
    results = results.filter(a => a.dioceseId === dioceseId);
  }
  if (parishId) {
    results = results.filter(a => a.parishId === parishId);
  }
  if (approved !== undefined) {
    const appVal = approved === 'true';
    results = results.filter(a => a.approved === appVal);
  }

  // Sort by date descending
  results.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  res.json(results);
});

// Create News Draft (Redator/Editor)
app.post('/api/news', (req, res) => {
  const data = req.body;
  if (!data.title || !data.content) {
    return res.status(400).json({ error: "Missing title or content" });
  }

  // Auto-blocking based on subscription status under the Asaas guidelines
  if (data.parishId) {
    const parish = parishesList.find(p => p.id === data.parishId);
    if (parish && (parish.subscriptionTier !== 'premium' || !parish.subscriptionActive)) {
      return res.status(403).json({ 
        error: "Publicação Bloqueada! Esta paróquia está no Plano Gratuito ou sua assinatura Asaas está inadimplente. A publicação de canais de notícias locais é restrita a assinantes Premium ativos." 
      });
    }
  }

  const categoryImages: Record<string, string> = {
    noticias: "https://images.unsplash.com/photo-1438210125605-18c87ed60a7e?auto=format&fit=crop&q=80&w=800",
    liturgia: "https://images.unsplash.com/photo-1548625361-155deee223d0?auto=format&fit=crop&q=80&w=800",
    doutrina: "https://images.unsplash.com/photo-1504051771394-dd2e66b2e08f?auto=format&fit=crop&q=80&w=800",
    eventos: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=800",
    diocesano: "https://images.unsplash.com/photo-1544085311-11a028465b03?auto=format&fit=crop&q=80&w=800",
    paroquial: "https://images.unsplash.com/photo-1515516969-d4008cc6241a?auto=format&fit=crop&q=80&w=800"
  };

  const selectedCategory = data.category || "noticias";
  const defaultImage = categoryImages[selectedCategory] || categoryImages.noticias;

  const newArticle: NewsArticle = {
    id: "n_" + Date.now().toString(),
    title: data.title,
    subtitle: data.subtitle || "",
    content: data.content,
    author: data.author || "Equipe Editorial",
    category: selectedCategory as any,
    dioceseId: data.dioceseId || undefined,
    parishId: data.parishId || undefined,
    tags: data.tags || [],
    date: new Date().toISOString().split('T')[0],
    views: 1,
    clicks: 1,
    approved: data.approved !== undefined ? data.approved : false,
    imagePlaceholderColor: data.imagePlaceholderColor || "bg-rose-900",
    imageUrl: data.imageUrl || defaultImage
  };

  newsList.push(newArticle);
  res.json({ success: true, article: newArticle });
});

// Approve/Reject/Edit News Article (Admin/Editor Nacional)
app.put('/api/news/:id', (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  const idx = newsList.findIndex(a => a.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: "Article not found" });
  }

  newsList[idx] = {
    ...newsList[idx],
    ...updateData
  };

  res.json({ success: true, article: newsList[idx] });
});

// Telemetry View/Click counts
app.post('/api/news/:id/action', (req, res) => {
  const { id } = req.params;
  const { type } = req.body; // 'view' or 'click'
  const article = newsList.find(a => a.id === id);

  if (article) {
    if (type === 'view') article.views += 1;
    if (type === 'click') article.clicks += 1;
    res.json({ success: true, views: article.views, clicks: article.clicks });
  } else {
    res.status(404).json({ error: "not found" });
  }
});


// 4. Advertising System Showcase (AdServer)
app.get('/api/ads', (req, res) => {
  const { position, dioceseId, parishId } = req.query;
  let matches = adSpotsList.filter(ad => ad.status === 'active');

  if (position) {
    matches = matches.filter(ad => ad.position === position);
  }

  // Filter regional ads
  if (dioceseId) {
    matches = matches.filter(ad => ad.position === 'national_top' || ad.dioceseId === dioceseId);
  } else if (parishId) {
    matches = matches.filter(ad => ad.position === 'national_top' || ad.parishId === parishId);
  }

  res.json(matches);
});

// Increment Ad Impression/Click count
app.post('/api/ads/:id/action', (req, res) => {
  const { id } = req.params;
  const { type } = req.body; // 'view' or 'click'
  const ad = adSpotsList.find(a => a.id === id);

  if (ad) {
    if (type === 'view') ad.views += 1;
    if (type === 'click') ad.clicks += 1;
    res.json({ success: true, views: ad.views, clicks: ad.clicks });
  } else {
    res.status(404).json({ error: "Ad not found" });
  }
});

// Create ad spot
app.post('/api/ads', (req, res) => {
  const { title, position, companyName, dioceseId, parishId, imageUrl, linkUrl } = req.body;
  if (!title || !companyName) return res.status(400).json({ error: "Missing params" });

  const newAd: AdSpot = {
    id: "ad_" + Date.now().toString(),
    title,
    position,
    companyName,
    dioceseId: dioceseId || undefined,
    parishId: parishId || undefined,
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600",
    linkUrl: linkUrl || "#",
    views: 0,
    clicks: 0,
    status: 'active'
  };

  adSpotsList.push(newAd);
  res.json({ success: true, ad: newAd });
});


// 5. Asaas Billing Simulation Endpoints
app.get('/api/billing/subscriptions', (req, res) => {
  res.json(subscriptionsList);
});

// Create new Subscription via simulated Asaas integration
app.post('/api/billing/subscriptions', (req, res) => {
  const { parishId, value, cycle, paymentMethod } = req.body;
  const parish = parishesList.find(p => p.id === parishId);

  if (!parish) {
    return res.status(400).json({ error: "Parish not found for licensing" });
  }

  // Create Sub
  const val = parseFloat(value) || 150.00;
  const newSub: AsaasSubscription = {
    id: "sub_" + Date.now().toString(),
    parishId: parish.id,
    parishName: parish.name,
    status: "PENDING", // Pending Pix or confirmation
    value: val,
    cycle: cycle || "MENSAL",
    paymentMethod: paymentMethod || "PIX",
    startDate: new Date().toISOString().split('T')[0],
    nextDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    payments: []
  };

  // Add initial pending invoice
  const pixQr = newSub.paymentMethod === 'PIX' ? 
    "00020126360014br.gov.bcb.pix0114testpixcopykey52040000530398654" + val.toFixed(0) + "005802BR5915PortalEcclesia6009Sao Paulo62070503***6304CA1F" : undefined;

  const initialPayment: AsaasPayment = {
    id: "pay_" + Date.now().toString(),
    value: val,
    paymentMethod: newSub.paymentMethod,
    status: "PENDING",
    date: new Date().toISOString().split('T')[0],
    pixQrCode: pixQr
  };

  newSub.payments.push(initialPayment);
  subscriptionsList.push(newSub);

  res.json({ success: true, subscription: newSub });
});

// Process Simulated Asaas Payment Confirmation (e.g. paying Pix or confirming card)
app.post('/api/billing/pay', (req, res) => {
  const { payId, subId } = req.body;
  const sub = subscriptionsList.find(s => s.id === subId);

  if (!sub) return res.status(454).json({ error: "Subscription not found" });
  const payment = sub.payments.find(p => p.id === payId);

  if (!payment) return res.status(404).json({ error: "Payment invoice not found" });

  payment.status = "CONFIRMED";
  sub.status = "ACTIVE";

  // Grant the parish active Premium benefits immediately
  const parish = parishesList.find(p => p.id === sub.parishId);
  if (parish) {
    parish.subscriptionActive = true;
    parish.subscriptionTier = "premium";
  }

  res.json({ success: true, subscription: sub });
});


// VITE INTEGRATION MIDDLEWARE FOR DEV / PRODUCTION

startViteServer();

async function startViteServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Serving compiled production assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
  });
}
