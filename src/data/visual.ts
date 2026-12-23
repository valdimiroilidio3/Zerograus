import { categorias, produtos, contactos } from "./catalogo.ts";
export const fontes = [
  "Inter",
  "Inter Tight",
  "IBM Plex Mono",
  "Georgia",
  "Arial",
  "Verdana",
  "Trebuchet MS",
  "system-ui",
];
export const imagens = [
  "desktop",
  "vertical",
  "casual",
  "casualVertical",
  "loja",
] as const;
export type Imagem = (typeof imagens)[number];
export const efeitos = {
  troca: "Troca de uniforme ao deslizar",
  lente: "Ondulação do cursor",
  movimento: "Paralaxe da fotografia",
  letras: "Movimento das letras",
};
export type Forma = {
  texto?: string;
  fonte?: string;
  tamanho?: number;
  movel?: number;
  peso?: number;
  cor?: string;
  espaco?: number;
  altura?: number;
  alinhamento?: "left" | "center" | "right";
};
export type Visual = {
  textos?: Record<string, Forma>;
  imagens?: Partial<Record<Imagem, string>>;
  efeitos?: Partial<Record<keyof typeof efeitos, boolean>>;
  limite?: number;
  fundo?: string;
  sombra?: number;
  brilho?: number;
  zoom?: number;
  posicao?: number;
};
export const campos: [string, string, string, string][] = [
  ["topo", "selo", "Campanha", "ZERO GRAUS UNIFORMES · 2027"],
  ["topo", "linha0", "Título · 1", "Ano novo."],
  ["topo", "linha1", "Título · 2", "Uniforme"],
  ["topo", "linha2", "Título · 3", "novo."],
  [
    "topo",
    "frase",
    "Subtítulo",
    "Da camisa aos sapatos, tudo para o regresso às aulas.",
  ],
  ["topo", "botao", "Botão", "Ver modelos e preços"],
  ["catalogo", "etiqueta", "Etiqueta", "Catálogo"],
  ["catalogo", "titulo", "Título", "Modelos e preços."],
  [
    "catalogo",
    "descricao",
    "Instruções",
    "Selecione um modelo para ver os tamanhos e preços em meticais.",
  ],
  ["catalogo", "indice", "Índice", "Índice"],
  ["contactos", "voltar", "Voltar", "Voltar ao topo"],
  ["contactos", "contactos", "Telefones", "Contactos"],
  ["contactos", "lojas", "Lojas", "Lojas"],
  ["contactos", "cotacao", "Cotação", contactos.cotacao],
  ["contactos", "moeda", "Moeda", "Preços em meticais (MT)"],
  [
    "contactos",
    "empresa",
    "Empresa",
    "Zero Graus Serviços, EI — Prestação de serviços e uniformes.",
  ],
  [
    "contactos",
    "aviso",
    "Nota",
    "Imagens ilustrativas. Os acabamentos podem variar consoante o modelo.",
  ],
];
for (const c of categorias) {
  campos.push(
    [c.id, "nome-" + c.id, "Título", c.nome],
    [c.id, "resumo-" + c.id, "Descrição", c.resumo],
  );
  for (const p of produtos.filter((p) => p.categoria === c.id))
    campos.push([c.id, "art-" + p.id, p.nome, p.nome]);
}
const defaults = new Map(campos.map(([, id, , texto]) => [id, texto]));
export const conteudo = (visual: Visual, id: string) =>
  visual.textos?.[id]?.texto?.trim() || defaults.get(id) || "";
// Fotografias da campanha alojadas no próprio site, sem URLs externas.
export function fotoLocal(src: string) {
  return /^\/emmanuel\/[a-z-]+\.webp$/.test(src);
}
export function validarVisual(v: Visual, extras: string[] = []) {
  const intervalo = (n: number | undefined, min: number, max: number) =>
    n === undefined || (Number.isFinite(n) && n >= min && n <= max);
  const cor = (c?: string) => c === undefined || /^#[a-f0-9]{6}$/i.test(c);
  if (
    !cor(v.fundo) ||
    !intervalo(v.limite, 0, 15) ||
    !intervalo(v.zoom, 100, 150) ||
    !intervalo(v.sombra, 0, 70) ||
    !intervalo(v.brilho, 50, 130) ||
    !intervalo(v.posicao, 0, 100)
  )
    return "Confirma o enquadramento e as cores.";
  for (const [id, f] of Object.entries(v.textos ?? {})) {
    if (
      (!defaults.has(id) && !extras.includes(id)) ||
      !f ||
      !cor(f.cor) ||
      (f.texto !== undefined &&
        (typeof f.texto !== "string" ||
          !f.texto.trim() ||
          f.texto.length > 240)) ||
      (f.fonte && !fontes.includes(f.fonte)) ||
      !intervalo(f.peso, 300, 900) ||
      !intervalo(f.tamanho, 10, 130) ||
      !intervalo(f.movel, 10, 72) ||
      !intervalo(f.espaco, -3, 8) ||
      !intervalo(f.altura, 0.85, 2)
    )
      return "Confirma o texto e a tipografia: " + (defaults.get(id) ?? id);
  }
  if (
    Object.values(v.imagens ?? {}).some(
      (src) =>
        src !== undefined &&
        !fotoLocal(src) &&
        !/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(src),
    ) ||
    JSON.stringify(v).length > 3100000
  )
    return "Reduz o tamanho das imagens do site.";
  return null;
}
