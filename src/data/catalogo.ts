/**
 * ZERO GRAUS UNIFORMES — Cotação 2027
 * Fonte de dados do catálogo.
 *
 * REGRAS APLICADAS (invioláveis):
 *  - Nenhum preço foi arredondado, estimado, convertido ou inventado.
 *  - Linhas cujo preço não pôde ser lido na fonte ficam com status "pendente"
 *    e NÃO apresentam valor numérico: aparecem como "Por confirmar".
 *  - Produtos semelhantes com preços diferentes nunca são fundidos.
 *  - A imagem da tabela original não foi anexada a este pedido; por isso apenas
 *    os valores declarados no briefing estão marcados como confirmados.
 *    O relatório completo está em `relatorioValidacao`.
 */

export type Faixa = {
  /** Rótulo tal como consta na fonte (ex.: "5–8 anos", "22–30") */
  label: string;
  /** Preço em meticais. `null` = por confirmar na fonte. */
  price: number | null;
};

export type Produto = {
  id: string;
  nome: string;
  categoria: string;
  /** Variante / acabamento quando existir na fonte */
  variante?: string;
  nota?: string;
  /** Grupos de tamanho/faixa etária preservados por produto */
  faixas: Faixa[];
  /** Preço único (acessórios) */
  preco?: number;
  status: "confirmado" | "pendente";
  /** Motivo de pendência — usado no relatório interno de validação */
  pendencia?: string;
};

export type Categoria = {
  id: string;
  num: string;
  nome: string;
  imagem: string;
  legenda: string;
  resumo: string;
};

export const categorias: Categoria[] = [
  {
    id: "saias",
    num: "01",
    nome: "Saias",
    imagem: "images/saias.jpg",
    legenda: "Saia lisa e saia xadrez · referência visual",
    resumo: "Saia, Saia Macacão, xadrez normal e xadrez com pregas.",
  },
  {
    id: "calcas",
    num: "02",
    nome: "Calças",
    imagem: "images/calcas.jpg",
    legenda: "Calça, khaki, xadrez e tervira · referência visual",
    resumo: "Cortes escolares em tecido liso, khaki, xadrez e tervira.",
  },
  {
    id: "calcotes",
    num: "03",
    nome: "Calções e bermudas",
    imagem: "images/calcotes.jpg",
    legenda: "Calções ZG, E.F. e Bermuda ZG · referência visual",
    resumo: "Calções escolares, calções de educação física e bermudas.",
  },
  {
    id: "camisas",
    num: "04",
    nome: "Camisas",
    imagem: "images/camisas.jpg",
    legenda: "Manga curta e comprida, simples e bordadas · referência visual",
    resumo: "Camisa curta e comprida, versões simples e bordadas.",
  },
  {
    id: "treino",
    num: "05",
    nome: "Fatos de treino",
    imagem: "images/treino.jpg",
    legenda: "Fato de Treino e variantes bordadas · referência visual",
    resumo: "Fato de Treino, versão bordada e versão especial bordada.",
  },
  {
    id: "polos",
    num: "06",
    nome: "Polos",
    imagem: "images/polos.jpg",
    legenda: "Polo e polo bordada · referência visual",
    resumo: "Polo escolar simples e com bordado.",
  },
  {
    id: "tshirts",
    num: "07",
    nome: "T-shirts desportivas",
    imagem: "images/polos.jpg",
    legenda: "T-shirt E.F. bordada · referência visual",
    resumo: "T-shirt de educação física com bordado.",
  },
  {
    id: "puloveres",
    num: "08",
    nome: "Pulôveres",
    imagem: "images/puloveres.jpg",
    legenda: "Plover e plover bord · referência visual",
    resumo: "Pulôver escolar simples e com bordado.",
  },
  {
    id: "sapatos",
    num: "09",
    nome: "Sapatos",
    imagem: "images/sapatos.jpg",
    legenda: "Sapato escolar · referência visual",
    resumo: "Sapato escolar em três grupos de preço.",
  },
  {
    id: "acessorios",
    num: "10",
    nome: "Acessórios",
    imagem: "images/acessorios.jpg",
    legenda: "Meia, gravata, gorro, luvas, cascol e cintos · referência visual",
    resumo: "Peças complementares com preço unitário.",
  },
];

const P = (
  id: string,
  nome: string,
  categoria: string,
  faixas: Faixa[],
  extra: Partial<Produto> = {},
): Produto => ({
  id,
  nome,
  categoria,
  faixas,
  status: faixas.length > 0 && faixas.some((f) => f.price !== null) ? "confirmado" : "pendente",
  ...extra,
});

/** Linha pendente: sem preço publicado até validação com a fonte original. */
const Q = (id: string, nome: string, categoria: string, extra: Partial<Produto> = {}): Produto => ({
  id,
  nome,
  categoria,
  faixas: [],
  status: "pendente",
  pendencia: "Preço e faixas de tamanho por transcrever da tabela “Cotação 2027”.",
  ...extra,
});

export const produtos: Produto[] = [
  // ── 01 Saias ───────────────────────────────────────────────
  P("saia", "Saia", "saias", [
    { label: "5–8 anos", price: 700 },
    { label: "9–13 anos", price: 800 },
    { label: "14–18 anos +", price: 900 },
  ]),
  Q("saia-macacao", "Saia Macacão", "saias"),
  Q("saia-xadrez-normal", "Saia Xadrez Normal", "saias"),
  Q("saia-xadrez-pregas", "Saia Xadrez Pregas", "saias"),
  Q("saia-aplic-zg", "Saia C/Aplic ZG", "saias", {
    variante: "Com aplicação",
    nota: "Variante com aplicação — não fundir com a Saia normal.",
  }),

  // ── 02 Calças ──────────────────────────────────────────────
  P("calca", "Calça", "calcas", [
    { label: "22–30", price: 800 },
    { label: "30–34", price: 900 },
    { label: "36–44", price: 1000 },
  ]),
  Q("calca-khaki", "Calça Khaki", "calcas"),
  Q("calca-xadrez", "Calça Xadrez", "calcas"),
  Q("calca-tervira", "Calça Tervira", "calcas"),

  // ── 03 Calções e bermudas ──────────────────────────────────
  Q("calcotes", "Calções", "calcotes"),
  Q("calcotes-zg", "Calções ZG", "calcotes"),
  Q("calcotes-ef", "Calções E.F.", "calcotes", {
    nota: "Educação física — manter separado das calções escolares.",
  }),
  Q("bermuda-zg", "Bermuda ZG", "calcotes"),

  // ── 04 Camisas ─────────────────────────────────────────────
  Q("camisa-curta", "Camisa curta", "camisas"),
  Q("camisa-curta-bord", "Camisa curta Bordada", "camisas", {
    variante: "Bordado",
    nota: "Variante bordada — preço próprio, distinto da camisa simples.",
  }),
  Q("camisa-comp", "Camisa comp.", "camisas"),
  Q("camisa-comp-bord", "Camisa comp. bord.", "camisas", {
    variante: "Bordado",
    nota: "Variante bordada — preço próprio, distinto da camisa simples.",
  }),

  // ── 05 Fatos de treino ─────────────────────────────────────
  Q("fato-treino", "Fato de Treino", "treino"),
  Q("fato-treino-bord", "Fato de Treino bord.", "treino", {
    variante: "Bordado",
  }),
  Q("fato-treino-especial", "Fato de Treino Especial bord.", "treino", {
    variante: "Especial · Bordado",
    nota: "Linha “especial” — não fundir com o fato de treino bordado.",
  }),

  // ── 06 Polos ───────────────────────────────────────────────
  Q("polo", "Polo", "polos"),
  Q("polo-bord", "Polo bordada", "polos", { variante: "Bordado" }),

  // ── 07 T-shirts desportivas ────────────────────────────────
  Q("tshirt-ef", "T-shirt E.F. bord.", "tshirts", {
    variante: "Educação física · Bordado",
  }),

  // ── 08 Pulôveres ───────────────────────────────────────────
  Q("plover", "Plover", "puloveres"),
  Q("plover-bord", "Plover bord.", "puloveres", { variante: "Bordado" }),

  // ── 09 Sapatos ─────────────────────────────────────────────
  P("sapatos", "Sapatos", "sapatos", [
    { label: "1.º grupo", price: 1300 },
    { label: "2.º grupo", price: 1500 },
    { label: "3.º grupo", price: 1580 },
  ], {
    nota: "Os grupos constam na fonte; as faixas de tamanho de cada grupo estão por confirmar.",
    pendencia: undefined,
  }),

  // ── 10 Acessórios ──────────────────────────────────────────
  acc("meia", "Meia", 220),
  acc("gravata", "Gravata", 220),
  acc("gorro", "Gorro", 220),
  acc("luvas", "Luvas", 220),
  acc("cascol", "Cascol", 220),
  acc("cinto-crianca", "Cintos de criança", 220),
  acc("cinto-adulto", "Cintos de adulto", 250),
];

function acc(id: string, nome: string, preco: number): Produto {
  return {
    id,
    nome,
    categoria: "acessorios",
    faixas: [],
    preco,
    status: "confirmado",
  };
}

/** Formatação monetária única em todo o catálogo. */
export const mt = (v: number) => `${v.toLocaleString("pt-PT")} MT`;

/** Faixas de tamanho distintas, pela ordem em que aparecem na fonte. */
export const faixasDisponiveis: string[] = Array.from(
  new Set(produtos.flatMap((p) => p.faixas.map((f) => f.label))),
);

/** Valores confirmados vs. pendentes — usado no cabeçalho do catálogo. */
export const resumoValidacao = {
  total: produtos.length,
  confirmados: produtos.filter((p) => p.status === "confirmado").length,
  pendentes: produtos.filter((p) => p.status === "pendente").length,
};

/** Relatório interno de validação (§16) — nada é publicado sem confirmação. */
export const relatorioValidacao = produtos
  .filter((p) => p.status === "pendente")
  .map((p) => ({
    id: p.id,
    produto: p.nome,
    categoria: categorias.find((c) => c.id === p.categoria)?.nome ?? p.categoria,
    motivo: p.pendencia ?? "Por confirmar na fonte.",
  }));

export const contactos = {
  marca: "Zero Graus Uniformes",
  morada: "Loja do Choupal, Av. de Moçambique, Moçambique",
  cotacao: "Cotação 2027",
  /**
   * Números de contacto: a fonte não foi anexada a este pedido.
   * Não são publicados dígitos que não possam ser verificados.
   */
  telefones: [] as string[],
};
