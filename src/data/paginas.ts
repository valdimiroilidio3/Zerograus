import { produtoDe, type Edicao } from "./edicao.ts";
export type Pagina = {
  slug: string;
  nome: string;
  versao: number;
  atualizado: string;
  publicada: boolean;
};
export function slugValido(slug: string) {
  return (
    /^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(slug) &&
    !["admin", "api", "index", "assets", "prever"].includes(slug)
  );
}
export function proporSlug(nome: string) {
  return nome
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 60);
}
export function copiarPagina(origem: Edicao, escola: string): Edicao {
  const copia = structuredClone(origem);
  const visual = copia.visual ?? {};
  return {
    ...copia,
    versao: 0,
    atualizado: null,
    escola,
    visual: {
      ...visual,
      textos: {
        ...visual.textos,
        selo: { ...visual.textos?.selo, texto: escola },
      },
    },
  };
}
export function visiveis(e: Edicao) {
  const artigos = e.artigos
    .filter((a) => !e.escola || !a.oculto)
    .map((a) => produtoDe(a, e.visual));
  const ids = new Set(artigos.map((a) => a.categoria));
  return { artigos, seccoes: e.seccoes.filter((c) => ids.has(c.id)) };
}
