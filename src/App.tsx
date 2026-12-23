import { useDados } from "./data/publicacao";
import { Catalogo } from "./components/Catalogo";
import { Hero } from "./components/Hero";
import { Nav } from "./components/Nav";
import { Rodape } from "./components/Rodape";
import { useReveal } from "./hooks/useReveal";

export default function App() {
  const { ids } = useDados();
  useReveal(ids.join(","));

  return (
    <div className="min-h-screen bg-paper">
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

      <Rodape />
    </div>
  );
}
