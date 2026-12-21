import { useEffect, useState, useRef, type PointerEvent } from "react";
import { preload } from "react-dom";
import casual from "../assets/images/casual.webp";
import uniforme from "../assets/images/uniforme.webp";
import portrait from "../assets/images/portrait.webp";
import casualPortrait from "../assets/images/portrait-casual.webp";
import { createRipple } from "./liquidRipple";
import "./Hero.css";

const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
const vertical = window.matchMedia("(max-aspect-ratio: 1/1)");
preload(vertical.matches ? portrait : uniforme, {
  as: "image",
  fetchPriority: "high",
});
if (hover.matches)
  preload(vertical.matches ? casualPortrait : casual, {
    as: "image",
    fetchPriority: "high",
  });

const headline = ["A identidade", "começa no", "uniforme."];

export function Hero() {
  const [isPortrait, setPortrait] = useState(vertical.matches);
  const [desktop, setDesktop] = useState(hover.matches);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const update = () => {
      setDesktop(hover.matches);
      setPortrait(vertical.matches);
      setPercent(0);
    };
    hover.addEventListener("change", update);
    vertical.addEventListener("change", update);
    return () => {
      hover.removeEventListener("change", update);
      vertical.removeEventListener("change", update);
    };
  }, []);

  const campaign = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hero = campaign.current;
    if (!hero) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = -1;
    let previousHeight = 0;
    const update = () => {
      frame = 0;
      // The fixed header occupies the space above the campaign at rest.
      const height = hero.offsetHeight;
      const travel = reduced.matches
        ? 0
        : Math.min(height, Math.max(0, window.scrollY));
      if (travel === previous && height === previousHeight) return;
      previous = travel;
      previousHeight = height;
      hero.style.setProperty("--travel", `${travel}px`);
      hero.style.setProperty("--depth", String(travel / height));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const ripple = useRef<ReturnType<typeof createRipple>>(undefined);

  useEffect(() => {
    const layer = canvas.current,
      image = photo.current;
    if (!desktop || !layer || !image) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function reset() {
      ripple.current?.dispose();
      ripple.current = undefined;
    }
    const init = () => {
      reset();
      if (!reduced.matches && image.naturalWidth)
        ripple.current = createRipple(layer, image);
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
  }, [desktop]);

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
    if (percent) setPercent(0);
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
    <section id="topo" aria-labelledby="hero-title" className="pt-14 sm:pt-16">
      <div
        ref={campaign}
        className="campaign"
        onPointerMove={desktop ? reveal : undefined}
        onPointerLeave={leave}
        onPointerCancel={leave}
      >
        <div className="campaign-photo">
          <img
            src={isPortrait ? portrait : uniforme}
            alt="Alunos da Ana Mogas com calças e saias cinzentas, camisas brancas e pulôver azul-marinho. Emblema bordado no peito e em branco nas gravatas."
            fetchPriority="high"
            className="uniform"
          />
          {desktop && (
            <>
              <img
                ref={photo}
                src={isPortrait ? casualPortrait : casual}
                className="casual"
                fetchPriority="high"
                alt=""
                style={{ opacity: percent / 100 }}
              />
              <canvas ref={canvas} aria-hidden="true" />
            </>
          )}
        </div>

        <div className="campaign-copy">
          <p className="u-label flex items-center gap-3">
            <span className="h-0.5 w-9 bg-orange-400" />
            ZERO GRAUS UNIFORMES · 2027
          </p>
          <h1
            id="hero-title"
            className="u-display"
            aria-label={headline.join(" ")}
          >
            {headline.map((line) => (
              <span
                key={line}
                className="block whitespace-pre"
                aria-hidden="true"
              >
                {Array.from(line, (letter, index) => (
                  <span key={index} className="hero-letter">
                    <span
                      className={letter === "." ? "text-orange-400" : undefined}
                    >
                      {letter}
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="campaign-summary">
            Uniformes escolares que unem conforto, confiança e identidade.
          </p>
          <a
            href="#catalogo"
            className="inline-flex items-center gap-6 rounded-full bg-[#ff832f] px-7 py-4 font-semibold text-[#091529] transition-colors hover:bg-orange-300"
          >
            Explorar catálogo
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

        {desktop && (
          <input
            type="range"
            className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:bottom-6 focus-visible:right-6 accent-orange-400"
            value={percent}
            min="0"
            max="100"
            step="5"
            aria-label="Comparar roupa casual e uniforme escolar"
            aria-valuetext={`${Math.round(percent)}% sem uniforme`}
            onChange={(event) => {
              leave();
              setPercent(event.target.valueAsNumber);
            }}
            onBlur={() => setPercent(0)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setPercent(0);
            }}
          />
        )}
      </div>
    </section>
  );
}
