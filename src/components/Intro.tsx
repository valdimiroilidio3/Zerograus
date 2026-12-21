import { useEffect, useState } from "react";
import { Logo } from "./Logo";

/** A entrada acompanha a preparação das imagens, não os bytes da rede. */
export function Intro({ onTerminar }: { onTerminar: () => void }) {
  const [progress, setProgress] = useState(0);
  const [sai, setSai] = useState(false);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const skip = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter") onTerminar();
    };
    window.addEventListener("keydown", skip);
    reduced.addEventListener("change", onTerminar);

    // O catálogo já está montado. Incluir só o primeiro bloco e evitar
    // descodificar a coleção inteira ou contar o mesmo recurso duas vezes.
    const images = document.querySelectorAll<HTMLImageElement>(
      ".intro img, .campaign-photo img, #catalogo section:first-of-type img",
    );
    const unique = new Map(Array.from(images, (image) => [image.src, image]));
    let ready = 0;
    for (const image of unique.values()) {
      image.loading = "eager";
      const settled = () => {
        ready++;
      };
      image.decode().then(settled, settled);
    }

    let start: number | undefined;
    let frame: number;
    let exit: number;
    let finish: number;
    let shown = 0;
    const tick = (now: number) => {
      start ??= now;
      const elapsed = Math.max(0, now - start - 180);
      const target = unique.size ? ready / unique.size : 1;
      // Suavizar saltos mesmo com as imagens já em cache.
      const t = Math.min(1, elapsed / 1450);
      const eased = t * t * (3 - 2 * t);
      shown = Math.min(target, eased, shown + 0.045);
      setProgress(Math.floor(shown * 100));
      if (shown < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        exit = window.setTimeout(() => setSai(true), 220);
        finish = window.setTimeout(onTerminar, 720);
      }
    };
    frame = requestAnimationFrame(tick);
    // Uma imagem lenta ou um separador inativo nunca bloqueia a loja.
    const timeout = window.setTimeout(onTerminar, 5000);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      clearTimeout(exit);
      clearTimeout(finish);
      window.removeEventListener("keydown", skip);
      reduced.removeEventListener("change", onTerminar);
    };
  }, [onTerminar]);

  return (
    <div
      className={`intro fixed inset-0 z-[100] grid place-items-center ${sai ? "intro-out" : ""}`}
    >
      <div className="intro-enter flex w-[min(76vw,21rem)] flex-col items-center">
        <Logo className="w-44 sm:w-52" />
        <div className="mt-12 w-full">
          <div className="mb-3 flex items-baseline justify-between font-medium tracking-tight text-[#26272a]">
            <span className="text-sm">Catálogo 2027</span>
            <span aria-hidden="true" className="text-xl tabular-nums">
              {progress}%
            </span>
          </div>
          <div
            className="h-1 overflow-hidden rounded-full bg-black/10"
            role="progressbar"
            aria-label="A preparar o catálogo 2027"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="intro-fill"
              style={{ transform: `translateX(${progress - 100}%)` }}
            />
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onTerminar}
        className="absolute right-5 top-5 min-h-11 rounded-full bg-black/5 px-5 text-sm font-medium text-neutral-600 transition-colors hover:bg-black/10 sm:right-8 sm:top-8"
      >
        Saltar
      </button>
    </div>
  );
}
