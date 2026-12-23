import {prever, useDados} from "./data/publicacao";
import { useCallback, useEffect, useState } from "react";
import { Catalogo } from "./components/Catalogo";
import { Hero } from "./components/Hero";
import { Intro } from "./components/Intro";
import { Nav } from "./components/Nav";
import { Rodape } from "./components/Rodape";
import { useReveal } from "./hooks/useReveal";

export default function App() {
  const [intro, setIntro] = useState(!prever);
  const terminarIntro = useCallback(() => setIntro(false), []);

  const { ids } = useDados();
  useReveal(ids.join(","));

  useEffect(() => {
    document.body.style.overflow = intro ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [intro]);

  return (
    <div className="min-h-screen bg-paper">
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
        </main>

        <Rodape pronto={!intro} />
      </div>
    </div>
  );
}
