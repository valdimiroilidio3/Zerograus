import { useCallback, useEffect, useState } from "react";
import { Catalogo } from "./components/Catalogo";
import { Consulta } from "./components/Consulta";
import { Hero } from "./components/Hero";
import { Intro } from "./components/Intro";
import { Nav } from "./components/Nav";
import { Rodape } from "./components/Rodape";
import { useReveal } from "./hooks/useReveal";

const CHAVE = "zg-intro-2027-v2";

export default function App() {
  const [intro, setIntro] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return false;
    try {
      return sessionStorage.getItem(CHAVE) !== "visto";
    } catch {
      return true;
    }
  });

  const terminarIntro = useCallback(() => {
    try {
      sessionStorage.setItem(CHAVE, "visto");
    } catch {
      /* modo privado — segue para o conteúdo na mesma */
    }
    setIntro(false);
  }, []);

  useReveal();

  useEffect(() => {
    document.body.style.overflow = intro ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [intro]);

  return (
    <div className="grain min-h-screen bg-paper">
      {intro && <Intro onTerminar={terminarIntro} />}

      <div inert={intro}>
        <a
          href="#catalogo"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:text-paper"
        >
          Saltar para o catálogo
        </a>

        <Nav />

        <main>
          <Hero />
          <Catalogo />
          <Consulta />
        </main>

        <Rodape />
      </div>
    </div>
  );
}
