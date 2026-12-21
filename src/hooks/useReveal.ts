import { useEffect, useState } from "react";

/**
 * Revela elementos `.reveal` quando entram no ecrã.
 * Respeta prefers-reduced-motion (o CSS já anula o estado inicial).
 */
export function useReveal() {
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
  }, []);
}

/** Secção ativa no índice lateral do catálogo. */
export function useSecaoAtiva(ids: string[]): string {
  const [ativa, setAtiva] = useState(ids[0] ?? "");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const seccoes = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    const io = new IntersectionObserver(
      (entradas) => {
        const visivel = entradas
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visivel) setAtiva(visivel.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 },
    );

    seccoes.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [ids.join("|")]);

  return ativa;
}
