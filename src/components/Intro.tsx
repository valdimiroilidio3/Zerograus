import { useEffect, useState } from "react";
import { Logo } from "./Logo";

/**
 * Abertura cinematográfica (1,5 s + transição).
 * - apenas uma vez por sessão;
 * - botão “Saltar” e salto com Escape;
 * - nunca bloqueia o conteúdo (o catálogo já está montado por baixo);
 * - desligada com prefers-reduced-motion.
 */
export function Intro({ onTerminar }: { onTerminar: () => void }) {
  const [sai, setSai] = useState(false);

  useEffect(() => {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzir) {
      onTerminar();
      return;
    }

    let remocao = 0;
    const finalizar = () => {
      setSai(true);
      remocao = window.setTimeout(onTerminar, 620);
    };

    const t1 = window.setTimeout(finalizar, 1500);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") {
        window.clearTimeout(t1);
        finalizar();
      }
    };
    window.addEventListener("keydown", esc);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(remocao);
      window.removeEventListener("keydown", esc);
    };
  }, [onTerminar]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-paper ${
        sai ? "intro-out" : ""
      }`}
      role="status"
      aria-live="polite"
      aria-label="Zero Graus Uniformes"
    >
      <div className="intro-enter flex flex-col items-center px-6 text-center">
        <Logo className="w-64 sm:w-80" />
        <p className="intro-tag u-label mt-6 text-graphite">Uniformes com identidade.</p>
        <span className="intro-tag mt-8 block h-px w-24 bg-line" />
      </div>

      <button
        type="button"
        onClick={() => {
          window.setTimeout(onTerminar, 0);
        }}
        className="u-label absolute right-5 top-5 rounded-full border border-line px-4 py-2 text-graphite transition-colors hover:border-ink hover:text-ink sm:right-8 sm:top-8"
      >
        Saltar
      </button>
    </div>
  );
}
