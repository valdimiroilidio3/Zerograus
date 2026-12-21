/** Transcrição da cotação 2027. Não equivale a validação comercial. */
export type Faixa = {
  /** Sem tamanho aplicável ou correspondência ainda por validar. */
  label: string | null;
  price: number | null;
};

export type Produto = {
  id: string;
  nome: string;
  categoria: string;
  faixas: Faixa[];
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
    id: "calcas",
    num: "01",
    nome: "Calças",
    imagem: "images/calcas.jpg",
    legenda: "Calça, khaki, xadrez e tervira · referência visual",
    resumo: "Cortes escolares em tecido liso, khaki, xadrez e tervira.",
  },
  {
    id: "saias",
    num: "02",
    nome: "Saias",
    imagem: "images/saias.jpg",
    legenda: "Saia lisa e saia xadrez · referência visual",
    resumo: "Saia, Saia Macacão, xadrez normal e xadrez com pregas.",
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
    imagem: "images/tshirts.jpg",
    legenda: "T-shirt · referência de corte, sem bordado",
    resumo: "T-shirt de educação física com bordado.",
  },
  {
    id: "puloveres",
    num: "08",
    nome: "Pulôveres",
    imagem: "images/puloveres.jpg",
    legenda: "Pulôver simples e bordado · referência visual",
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

// Só os rótulos são partilhados. Cada linha tem a sua própria lista de preços em MT.
const base = ["22–30", "30–34", "36–44"];
const curta = ["22–28", "30–34", "36–44"];
const zg = ["02–05", "06–13", "14–18"];
const camisa = ["4, 5, 6", "1, 12, 14", "16, S, M, L", "XL, 2XL"];
const treino = ["24, 26, 28", "30, 32, 34", "36, 38"];
const polo = ["8, 10, 10", "12, 14, 16", "16, S, M, L", "XL, 2XL"];
const sobreposicao = "Tamanhos por confirmar. A tabela não permite associar cada preço ao respetivo grupo.";
const numeros = "Tamanhos numéricos por confirmar. A leitura de 1 ou 10 é ambígua.";
const polos = "O primeiro grupo aparece como «8, 10, 10» na tabela. Confirme a repetição do 10 com a loja.";
const grafia = "Confirmar a designação comercial «Plover» com a loja.";

type Revisao = { pendencia: string };

function produto(
  id: string,
  nome: string,
  categoria: string,
  tamanhos: string[] | null,
  valores: (number | null)[],
  revisao?: Revisao,
): Produto {
  if (tamanhos && tamanhos.length !== valores.length) throw new Error(`Grupos de preço em falta: ${id}`);
  return {
    id,
    nome,
    categoria,
    pendencia: revisao?.pendencia,
    faixas: valores.map((price, i) => ({ label: tamanhos?.[i] ?? null, price })),
  };
}

function acessorio(id: string, nome: string, valor: number) {
  return produto(id, nome, "acessorios", null, [valor]);
}

export const produtos: Produto[] = [
  produto("calca", "Calça", "calcas", base, [800, 900, 1000]),
  produto("calca-khaki", "Calça Khaki", "calcas", zg, [1000, 1100, 1200]),
  produto("calca-xadrez", "Calça Xadrez", "calcas", null, [900, 1000, 1100], {
    pendencia: sobreposicao,
  }),
  produto("calca-tervira", "Calça Tervira", "calcas", null, [550, 600], {
    pendencia: sobreposicao,
  }),

  produto("saia", "Saia", "saias", curta, [700, 800, 900]),
  produto("saia-macacao", "Saia Macacão", "saias", base, [500, 550, 600]),
  produto("saia-xadrez-normal", "Saia Xadrez Normal", "saias", base, [750, 850, 950]),
  produto("saia-xadrez-pregas", "Saia Xadrez Pregas", "saias", base, [1100, 1200, 1300]),
  produto("saia-aplic-zg", "Saia com aplicação ZG", "saias", zg, [800, 900, 1000]),

  produto("calcotes", "Calções", "calcotes", base, [550, 580, 630]),
  produto("calcotes-zg", "Calções ZG", "calcotes", base, [550, 580, 900]),
  produto("calcotes-ef", "Calções E.F.", "calcotes", curta, [550, 600, 650]),
  produto("bermuda-zg", "Bermuda ZG", "calcotes", base, [550, 650, 750]),

  produto("camisa-curta", "Camisa curta", "camisas", camisa, [550, 600, 650, 680], { pendencia: numeros }),
  produto("camisa-curta-bord", "Camisa curta bordada", "camisas", camisa, [600, 630, 650, 700], {
    pendencia: numeros,
  }),
  produto(
    "camisa-comp",
    "Camisa comprida",
    "camisas",
    ["4, 6, 8", "10, 12, 14", "16, S, M, L", "XL, 2XL"],
    [530, 580, 630, 650],
    { pendencia: numeros },
  ),
  produto(
    "camisa-comp-bord",
    "Camisa comprida bordada",
    "camisas",
    ["4, 5, 6", "1, 12, 14", "16, S, M, L, XL"],
    [630, 680, 700],
    { pendencia: numeros },
  ),

  produto("fato-treino", "Fato de Treino", "treino", treino, [1400, 1500, 1600]),
  produto("fato-treino-bord", "Fato de Treino bordado", "treino", treino, [1400, 1500, 1600]),
  produto("fato-treino-especial", "Fato de Treino Especial bordado", "treino", treino, [1600, 1700, 1800]),

  produto("polo", "Polo", "polos", polo, [430, 450, 480, 530], { pendencia: polos }),
  produto("polo-bord", "Polo bordada", "polos", polo, [550, 580, 600, 650], {
    pendencia: polos,
  }),
  produto(
    "tshirt-ef",
    "T-shirt E.F. bordada",
    "tshirts",
    ["11, 12", "13, 14, 15, 16", "XS, S, M, L até 2XL"],
    [500, 550, 600],
  ),
  produto("plover", "Plover (pulôver)", "puloveres", treino, [900, 950, 1000], { pendencia: grafia }),
  produto("plover-bord", "Plover bordado", "puloveres", treino, [1000, 1050, 1100], { pendencia: grafia }),
  produto(
    "sapatos",
    "Sapatos",
    "sapatos",
    ["7, 8, 9, 10, 11, 12", "13, 1, 2, 3, 4", "5, 6, 7, 8, 9, 10"],
    [1300, 1500, 1580],
    {
      pendencia:
        "Possível segunda escala, por confirmar. Grupo 1: 27, 28, 29, 30, 31, 32. Grupo 2: 33, 34, 35, 36, 37. Grupo 3: 38, 39, 40, 41, 42, 43.",
    },
  ),

  acessorio("meia", "Meias", 220),
  acessorio("gravata", "Gravata", 220),
  acessorio("gorro", "Gorro", 220),
  acessorio("luvas", "Luvas", 220),
  acessorio("cascol", "Cascol", 220),
  acessorio("cinto-crianca", "Cinto de criança", 220),
  acessorio("cinto-adulto", "Cinto de adulto", 250),
];

export const mt = (v: number) => `${v.toLocaleString("pt-PT")} MT`;

export const faixasDisponiveis = Array.from(
  new Set(
    produtos.flatMap((p) => p.faixas.flatMap((f) => (f.price !== null && f.label !== null ? [f.label] : []))),
  ),
);

export const relatorioValidacao = produtos
  .filter((p) => p.pendencia)
  .map((p) => ({
    id: p.id,
    produto: p.nome,
    categoria: categorias.find((c) => c.id === p.categoria)?.nome ?? p.categoria,
    motivo: p.pendencia,
  }));

export const resumoValidacao = {
  total: produtos.length,
  pendentes: relatorioValidacao.length,
};

export const contactos = {
  marca: "Zero Graus Uniformes",
  moradas: ["Estrada N4, Maputo, Moçambique", "Loja do Choupal, Av. de Moçambique, Moçambique"],
  cotacao: "Cotação 2027",
  // União dos contactos do cabeçalho e rodapé, sem repetir números.
  telefones: ["84 518 4530", "84 830 4000", "87 830 4000", "86 830 4001", "85 272 8103"],
};
