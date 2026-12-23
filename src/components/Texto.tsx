import { type CSSProperties } from "react";
import { conteudo } from "../data/visual";
import { useDados } from "../data/publicacao";
export function useTexto() {
  const { visual } = useDados();
  function props(id: string) {
    const f = visual.textos?.[id] ?? {};
    return {
      "data-texto": id,
      "data-pc": f.tamanho ? "sim" : undefined,
      "data-movel": f.movel ? "sim" : undefined,
      style: {
        fontFamily: f.fonte,
        fontWeight: f.peso,
        color: f.cor,
        letterSpacing: f.espaco != null ? `${f.espaco}px` : undefined,
        lineHeight: f.altura,
        textAlign: f.alinhamento,
        "--pc": f.tamanho ? `${f.tamanho}px` : undefined,
        "--movel": f.movel ? `${f.movel}px` : undefined,
      } as CSSProperties,
    };
  }
  return { props, txt: (id: string) => conteudo(visual, id), visual };
}
