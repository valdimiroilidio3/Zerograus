import { useEffect, useState } from "react";
import { Logo } from "./Logo";

// O Vite integra as imagens no HTML. Usar a transferência já feita, sem
// descarregar dados adicionais, mesmo onde não existe navigator.connection.
function ritmoEntrada() {
  const [pagina] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  const rede = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection;
  const transferencia = pagina ? Math.max(0, pagina.responseEnd - pagina.fetchStart) : 0;
  const lenta = ["slow-2g", "2g", "3g"].includes(rede?.effectiveType ?? "");
  const atraso = Math.min(1000, Math.max(lenta ? 750 : 0, transferencia * 0.35));
  const duracao = 2050 + Math.random() * 280 + atraso;

  // Variar as acelerações e os pontos de pausa, sem inverter a contagem.
  const etapas = [
    [0, 0],
    [0.26 + Math.random() * 0.06, 30 + Math.random() * 14],
    [0.57 + Math.random() * 0.06, 70 + Math.random() * 12],
    [0.81, 93 + Math.random() * 4],
    [1, 100],
  ];
  return (tempo: number) => {
    const t = tempo / duracao;
    for (let i = 1; i < etapas.length; i++) {
      const [fim, ate] = etapas[i];
      if (t >= fim) continue;
      const [inicio, de] = etapas[i - 1];
      const x = (t - inicio) / (fim - inicio);
      return de + (ate - de) * x * x * (3 - 2 * x);
    }
    return 100;
  };
}

/** A entrada acompanha a preparação das imagens, não os bytes da rede. */
export function Intro({ onTerminar }: { onTerminar: () => void }) {
  const [progress, setProgress] = useState(0);
  const [sai, setSai] = useState(false);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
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

    const ritmo = ritmoEntrada();
    let start: number | undefined;
    let anterior = 0;
    let mostrado = 0;
    let frame: number;
    let exit: number;
    let finish: number;
    const complete = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      setProgress(100);
      if (!reduced.matches) exit = window.setTimeout(() => setSai(true), 220);
      finish = window.setTimeout(onTerminar, reduced.matches ? 320 : 720);
    };
    const tick = (now: number) => {
      start ??= now;
      const elapsed = Math.max(0, now - start - 180);
      const target = unique.size ? ready / unique.size : 1;
      // Com movimento reduzido, mostrar só os estados inicial e final.
      if (reduced.matches) {
        if (target === 1 && elapsed >= 120) return complete();
      } else {
        // Reservar os últimos pontos para as imagens. Se uma demorar,
        // retomar a contagem gradualmente em vez de saltar para 100%.
        const limite = target === 1 ? 100 : 65 + 30 * target;
        mostrado = Math.min(ritmo(elapsed), limite, mostrado + (elapsed - anterior) * 0.14);
        anterior = elapsed;
        if (mostrado >= 100) return complete();
        setProgress(Math.floor(mostrado));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // Reservar tempo para mostrar 100% mesmo se uma imagem demorar.
    const timeout = window.setTimeout(complete, 4200);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      clearTimeout(exit);
      clearTimeout(finish);
      reduced.removeEventListener("change", onTerminar);
    };
  }, [onTerminar]);

  return (
    <div
      className={`intro fixed inset-0 z-[100] grid place-items-center ${sai ? "intro-out" : ""}`}
    >
      <div className="intro-enter flex w-[min(68vw,17rem)] flex-col items-center">
        <Logo variante="intro" />
        <div className="mt-14 w-full">
          <div className="mb-3 flex items-baseline justify-between text-sm font-medium tracking-tight text-[#485467]">
            <span className="text-sm">Catálogo 2027</span>
            <span aria-hidden="true" className="tabular-nums text-ink">
              {progress}%
            </span>
          </div>
          <div
            className="h-[3px] overflow-hidden rounded-full bg-black/10"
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
    </div>
  );
}
