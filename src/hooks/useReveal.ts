import { useEffect, useState } from "react";

/**
 * Revela elementos `.reveal` quando entram no ecrã.
 * Respeta prefers-reduced-motion (o CSS já anula o estado inicial).
 */
export function useReveal(seccoes: string) {
  useEffect(() => {
    const alvos = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.is-in)"));
    if (!alvos.length) return;

    if (typeof IntersectionObserver === "undefined") {
      alvos.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const io = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );

    alvos.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [seccoes]);
}

/** Secção ativa no índice lateral do catálogo. */
export function useSecaoAtiva(ids: string[]): string {
  const [ativa, setAtiva] = useState(ids[0] ?? "");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const seccoes = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    // Observar uma linha abaixo do cabeçalho e do seletor fixos, mesmo
    // em modo paisagem. Margens percentuais não seguem a altura da janela.
    let observer: IntersectionObserver;
    const observar = () => {
      observer?.disconnect();
      const linha = Math.min(156, window.innerHeight - 1);
      const fundo = window.innerHeight - linha - 1;
      observer = new IntersectionObserver(
        (entradas) => {
          const atual = entradas.find((e) => e.isIntersecting);
          if (atual) setAtiva(atual.target.id);
        },
        { rootMargin: `-${linha}px 0px -${fundo}px 0px` },
      );
      seccoes.forEach((s) => observer.observe(s));
    };
    observar();
    window.addEventListener("resize", observar);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observar);
    };
  }, [ids]);

  return ids.includes(ativa) ? ativa : ids[0] ?? "";
}
