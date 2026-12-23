import { validarVisual, type Visual } from './visual.ts';
import { categorias, produtos, contactos, type Faixa } from "./catalogo.ts";

const paleta: Record<string, string[]> = {
  calcas: ["#e4e9f1", "#365378"],
  saias: ["#dcefe3", "#226046"],
  calcotes: ["#d6eaff", "#145c94"],
  camisas: ["#f0f6fb", "#3d5977"],
  treino: ["#f9ded3", "#963c22"],
  polos: ["#fff0cb", "#80530c"],
  tshirts: ["#d4eceb", "#14605f"],
  puloveres: ["#f2e4d8", "#74462f"],
  sapatos: ["#e0eae6", "#305c54"],
  acessorios: ["#ffe3c6", "#94420d"],
};
export type Artigo = {
  id: string;
  faixas: Faixa[];
  foto?: string;
  alt?: string;
};
export type Seccao = {
  id: string;
  tom: string;
  acento: string;
  legenda: string;
  foto?: string;
};
export type Edicao = {
  visual?: Visual;
  versao: number;
  atualizado: string | null;
  artigos: Artigo[];
  seccoes: Seccao[];
  contactos: Pick<typeof contactos, "telefones" | "moradas">;
};
export const original: Edicao = {
  versao: 0,
  atualizado: null,
  artigos: produtos.map(({ id, faixas }) => ({ id, faixas })),
  seccoes: categorias.map(({ id, legenda }) => ({
    id,
    legenda,
    tom: paleta[id][0],
    acento: paleta[id][1],
  })),
  contactos: { telefones: contactos.telefones, moradas: contactos.moradas },
};

function luminosidade(cor: string) {
  if (!/^#[a-f0-9]{6}$/i.test(cor)) return NaN;
  return [0.2126, 0.7152, 0.0722].reduce((sum, p, i) => {
    const n = parseInt(cor.slice(i * 2 + 1, i * 2 + 3), 16) / 255;
    return sum + p * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
  }, 0);
}
function unicos(lista: string[]) {
  return new Set(lista).size === lista.length;
}
function fotoValida(foto?: string) {
  return (
    foto === undefined ||
    (typeof foto === "string" &&
      /^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/.test(foto))
  );
}
function texto(v: string, max = 140) {
  return typeof v === "string" && !!v.trim() && v.length <= max;
}
export function validar(e: Edicao): string | null {
  if (
    !Number.isInteger(e.versao) ||
    (e.atualizado !== null && !Number.isFinite(Date.parse(e.atualizado)))
  )
    return "Versão inválida.";
  if (
    e.artigos.length !== produtos.length ||
    e.seccoes.length !== categorias.length ||
    !unicos(e.artigos.map((p) => p.id)) ||
    !unicos(e.seccoes.map((c) => c.id))
  )
    return "Verifica a lista de produtos e secções.";
  for (const c of e.seccoes) {
    const ref = categorias.find((x) => x.id === c.id);
    if (!ref || !fotoValida(c.foto) || !texto(c.legenda))
      return "Verifica a fotografia e a legenda da secção.";
    const fundo = luminosidade(c.tom);
    if (!(
      fundo >= 0.56 && (fundo + 0.05) / (luminosidade(c.acento) + 0.05) >= 4.5
    ))
      return `${ref.nome}: usa um fundo mais claro e um título mais escuro.`;
  }
  for (const a of e.artigos) {
    const p = produtos.find((x) => x.id === a.id);
    if (
      !p ||
      !fotoValida(a.foto) ||
      (a.alt !== undefined && !texto(a.alt, 250))
    )
      return "Verifica as fotografias e descrições.";
    const f = a.faixas;
    if (
      !Array.isArray(f) ||
      !f.length ||
      f.length > 20 ||
      f.some(
        (g) =>
          !Number.isSafeInteger(g.price) || g.price <= 0 || g.price > 9999999,
      )
    )
      return `${p.nome}: indica preços inteiros positivos em MT.`;
    if (p.categoria === "acessorios" && (f.length !== 1 || f[0].label !== null))
      return "Os acessórios têm apenas um preço.";
    if (
      !f.every((g) => g.label === null) &&
      (f.some((g) => !texto(g.label!, 60)) ||
        !unicos(f.map((g) => g.label!.trim())))
    )
      return `${p.nome}: completa os grupos de tamanhos sem repetir etiquetas.`;
    if (p.categoria === "sapatos") {
      let anterior = 0;
      for (const g of f) {
        if (
          !g.pares?.length ||
          g.pares.length > 6 ||
          g.label !== g.pares.map(([n]) => n).join(", ")
        )
          return "Confirma os pares de sapatos.";
        for (const [n, eu] of g.pares) {
          if (
            !Number.isInteger(n) ||
            n < 1 ||
            n > 99 ||
            !Number.isInteger(eu) ||
            eu <= anterior ||
            eu > 99
          )
            return "Confirma a ordem crescente dos tamanhos europeus.";
          anterior = eu;
        }
      }
      if (
        JSON.stringify(f) !==
        JSON.stringify(e.artigos.find((x) => x.id === "sapatos")?.faixas)
      )
        return "Os dois modelos de sapatos devem ter as mesmas faixas.";
    }
  }
  const { telefones, moradas } = e.contactos;
  if (
    !telefones.length ||
    telefones.length > 15 ||
    !unicos(telefones.map((n) => n.replace(/\s/g, ""))) ||
    telefones.some(
      (n) => !texto(n, 20) || !/^\d{9}$/.test(n.replace(/\s/g, "")),
    )
  )
    return "Contactos: usa números de 9 dígitos sem +258, sem repetições.";
  if (
    !moradas.length ||
    moradas.length > 15 ||
    !unicos(moradas) ||
    moradas.some((m) => !texto(m))
  )
    return "Verifica as moradas das lojas.";
  if (
    JSON.stringify(e.artigos).length > 5900000 ||
    JSON.stringify(e.seccoes).length > 3900000
  )
    return "Fotografias demasiado grandes. Reduz o tamanho das imagens.";
  return validarVisual(e.visual ?? {});
}
