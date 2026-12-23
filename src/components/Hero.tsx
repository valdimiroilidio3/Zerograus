import {useTexto} from "./Texto";
import {caminho,prever,privado,useDados} from "../data/publicacao";
import { useEffect, useLayoutEffect, useState, useRef, type PointerEvent } from "react";
import { preload } from "react-dom";
import casual from "../assets/images/casual.webp";
import uniforme from "../assets/images/uniforme.webp";
import portrait from "../assets/images/portrait.webp";
import casualPortrait from "../assets/images/portrait-casual.webp";
import { createRipple } from "./liquidRipple";
import "./Hero.css";

const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
const vertical = window.matchMedia("(max-aspect-ratio: 1/1)");
if (caminho === null && !prever && !privado) {
  const priority = { as: "image", fetchPriority: "high" } as const;
  preload(vertical.matches ? portrait : uniforme, priority);
  if (hover.matches) preload(vertical.matches ? casualPortrait : casual, priority);
}

export function Hero() {
  const [isPortrait, setPortrait] = useState(vertical.matches);
  const [rato, setDesktop] = useState(hover.matches);
  const {props,txt,visual}=useTexto();
  const {escola}=useDados();
  const emmanuel=caminho==="colegioemanuel" || (prever && escola==="Colégio Emmanuel");
  const selo=emmanuel ? txt("selo").replace(/^Colégio Emmanuel · (\d{4})$/, "Ano letivo · $1") : txt("selo");
  const headline=[txt('linha0'),txt('linha1'),txt('linha2')];
  const efeitos=visual.efeitos??{};
  const fotos=visual.imagens??{};
  const principal=isPortrait?fotos.vertical:fotos.desktop;
  const alternativa=isPortrait?fotos.casualVertical:fotos.casual;
  const desktop=rato && !(prever && isPortrait) && Boolean(principal)===Boolean(alternativa);
  const troca=desktop && efeitos.troca!==false;
  const lente=desktop && efeitos.lente!==false;
  const casualSrc=alternativa??(isPortrait?casualPortrait:casual);
  if (principal) preload(principal, { as: "image", fetchPriority: "high" });
  if (alternativa && (troca || lente)) preload(alternativa, { as: "image", fetchPriority: "high" });
  const campaign = useRef<HTMLDivElement>(null);
  const wardrobe = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const manual = useRef(false);

  // A distância que a fotografia fica fixa é o percurso da troca de roupa.
  // Atualizar só a máscara, sem renderizar novamente a hero a cada scroll.
  useLayoutEffect(() => {
    const panel = campaign.current;
    const control = slider.current;
    const layer = wardrobe.current;
    if (!troca || !panel || !control || !layer) return;
    const native = CSS.supports("animation-timeline: view()") && CSS.supports("animation-range: exit-crossing");
    const hero = panel.parentElement!;
    let frame = 0;
    let distance = 0;
    let start = 0;
    let last = -1;
    const sync = () => {
      if (manual.current) return;
      const t = distance > 0 ? Math.min(1, Math.max(0, (scrollY - start) / distance)) : 1;
      if (last === t) return;
      last = t;
      const progress = t * t * (3 - 2 * t);
      const percent = Math.round(progress * 100);
      if (!native) layer.style.setProperty("--troca", `${progress * 100}%`);
      if (control.value === String(percent) && control.hasAttribute("aria-valuetext")) return;
      control.value = String(percent);
      control.setAttribute("aria-valuetext", `${percent}% com uniforme`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        sync();
      });
    };
    const measure = () => {
      const header = parseFloat(getComputedStyle(hero).paddingTop);
      start = hero.getBoundingClientRect().top + scrollY;
      // Reservar os últimos 16% para ver o conjunto antes da onda.
      distance = (hero.offsetHeight - panel.offsetHeight - header) * 0.84;
      sync();
    };
    const restore = () => {
      last = -1;
      layer.removeAttribute("data-manual");
      schedule();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    observer.observe(panel);
    window.addEventListener("scroll", schedule, { passive: true });
    control.addEventListener("blur", restore);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      control.removeEventListener("blur", restore);
      cancelAnimationFrame(frame);
      manual.current = false;
      layer.style.removeProperty("--troca");
    };
  }, [troca]);

  useEffect(() => {
    const update = () => {
      setDesktop(hover.matches);
      setPortrait(vertical.matches);
    };
    hover.addEventListener("change", update);
    vertical.addEventListener("change", update);
    return () => {
      hover.removeEventListener("change", update);
      vertical.removeEventListener("change", update);
    };
  }, []);

  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const ripple = useRef<ReturnType<typeof createRipple>>(undefined);

  useEffect(() => {
    const layer = canvas.current,
      image = photo.current;
    if (!lente || !layer || !image) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function reset() {
      ripple.current?.dispose();
      ripple.current = undefined;
    }
    const init = () => {
      reset();
      if (!reduced.matches && image.naturalWidth)
        ripple.current = createRipple(layer, image, visual.posicao, visual.zoom);
    };
    if (image.complete) init();
    image.addEventListener("load", init);
    reduced.addEventListener("change", init);
    layer.addEventListener("webglcontextlost", reset);
    return () => {
      reset();
      image.removeEventListener("load", init);
      reduced.removeEventListener("change", init);
      layer.removeEventListener("webglcontextlost", reset);
    };
  }, [lente,casualSrc,visual.posicao,visual.zoom]);

  function leave() {
    ripple.current?.leave();
    photo.current?.classList.remove("lens");
  }

  function reveal(event: PointerEvent<HTMLElement>) {
    const image = photo.current;
    if (!image || event.pointerType === "touch") return;
    const bounds = image.getBoundingClientRect();
    const u = (event.clientX - bounds.left) / bounds.width;
    const v = (event.clientY - bounds.top) / bounds.height;
    if (
      v < 0 ||
      v > 1 ||
      (event.target instanceof HTMLInputElement && event.buttons)
    )
      return leave();
    if (ripple.current) {
      image.classList.remove("lens");
      ripple.current.move(u, v);
    } else {
      image.style.setProperty("--x", `${u * 100}%`);
      image.style.setProperty("--y", `${v * 100}%`);
      image.classList.add("lens");
    }
  }

  return (
    <section id="topo" data-fixo={!troca} data-sem-movimento={efeitos.movimento===false} data-sem-letras={efeitos.letras===false} aria-labelledby="hero-title" className="pt-14 sm:pt-16">
      <div
        ref={campaign}
        className="campaign" data-emmanuel={emmanuel || undefined}
        onPointerMove={lente ? reveal : undefined}
        onPointerLeave={leave}
        onPointerCancel={leave}
      >
        <div className="campaign-backdrop">
          <div className="campaign-photo" style={{filter:visual.brilho?`brightness(${visual.brilho}%)`:undefined,scale:visual.zoom?String(visual.zoom/100):undefined,'--sombra':(visual.sombra??0)/100,'--foco':visual.posicao!=null?`${visual.posicao}%`:undefined} as React.CSSProperties}>
            <img
              src={principal??(isPortrait ? portrait : uniforme)}
              alt={principal?.startsWith("/emmanuel/") ? "Três alunos do Colégio Emmanuel com polos cinzentos e emblemas laranja. À esquerda, o rapaz usa calças azul-escuras. As meninas usam saias com duas pregas laterais: cinzento-escuro ao centro e amarelo-alaranjado à direita." : principal?"Campanha Zero Graus":"Da esquerda para a direita: aluno da Ana Mogas com cinto preto, aluna do Colégio Emmanuel com polo cinzento-claro de manga curta, emblema laranja sem fundo e calças azul-escuras, e aluna do ensino primário com camisa azul-clara e saia azul-escura com duas pregas laterais."}
              fetchPriority="high"
              className="uniform"
            />
            {(troca||lente) && (
              <>
                {troca && <div className="wardrobe" ref={wardrobe}>
                  <div className="wardrobe-edge">
                    <img src={casualSrc} alt="" />
                  </div>
                  <div className="wardrobe-solid">
                    <img src={casualSrc} alt="" fetchPriority="high" />
                  </div>
                </div>}
                {lente && <><img
                  ref={photo}
                  src={casualSrc}
                  className="casual"
                  fetchPriority="high"
                  alt=""
                />
                <canvas ref={canvas} aria-hidden="true" /></>}
              </>
            )}
            {emmanuel && (
              <p className="campaign-school">
                <span className="u-label">Catálogo exclusivo para</span>{" "}
                <strong><span className="text-orange-400">Colégio</span> Emmanuel</strong>
              </p>
            )}
          </div>
        </div>

        <div className="campaign-copy">
          <p className="u-label flex items-center gap-3">
            <span className="h-0.5 w-9 bg-orange-400" />
            <span {...props("selo")}>{selo}</span>
          </p>
          <h1
            id="hero-title"
            className="u-display"
            aria-label={headline.join(" ")}
          >
            {headline.map((line, i) => (
              <span
                key={i} {...props("linha"+i)}
                className={`block whitespace-pre-wrap ${i === headline.length - 1 ? "text-orange-400" : ""}`}
                aria-hidden="true"
              >
                {Array.from(line, (letter, index) => (
                  <span key={index} className="hero-letter">
                    <span>{letter}</span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p {...props("frase")} className="campaign-summary">
            {txt("frase")}
          </p>
          <a
            href="#catalogo"
            className="inline-flex items-center gap-3 rounded-full bg-[#ff832f] px-5 py-4 text-sm sm:gap-6 sm:px-7 sm:text-base font-semibold text-[#091529] transition-colors hover:bg-orange-300"
          >
            <span {...props("botao")}>{txt("botao")}</span>
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path d="M2 10h16m-7-7 7 7-7 7" />
            </svg>
          </a>
        </div>

        {troca && (
          <input
            type="range"
            className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:bottom-6 focus-visible:right-6 accent-orange-400"
            ref={slider}
            min="0"
            max="100"
            step="1"
            aria-label="Comparar roupa casual e uniforme escolar"
            onChange={(event) => {
              leave();
              manual.current = true;
              const percent = event.target.valueAsNumber;
              wardrobe.current?.setAttribute("data-manual", "");
              wardrobe.current?.style.setProperty("--troca", `${percent}%`);
              event.target.setAttribute("aria-valuetext", `${percent}% com uniforme`);
            }}
            onBlur={() => { manual.current = false; }}
            onKeyDown={(event) => {
              if (event.key === "Escape") event.currentTarget.blur();
            }}
          />
        )}
      </div>
    </section>
  );
}
