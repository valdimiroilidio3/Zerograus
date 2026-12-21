import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const links = [
  { href: "#topo", texto: "Início" },
  { href: "#catalogo", texto: "Catálogo" },
  { href: "#tamanhos", texto: "Tamanhos e preços" },
  { href: "#contactos", texto: "Contactos" },
];

export function Nav() {
  const [aberto, setAberto] = useState(false);
  const [rolou, setRolou] = useState(false);

  useEffect(() => {
    const onScroll = () => setRolou(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b bg-paper/85 backdrop-blur-xl transition-colors duration-300 ${
        rolou ? "border-black/10" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-6 px-5 sm:h-16 sm:px-8 lg:px-12">
        <a href="#topo" onClick={() => setAberto(false)} className="flex min-h-11 items-center" aria-label="Zero Graus Uniformes — início">
          <Logo />
        </a>

        <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="relative py-1 text-[0.875rem] font-medium text-ink/75 transition-colors hover:text-ink after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-zg after:transition-transform after:duration-300 hover:after:scale-x-100"
            >
              {l.texto}
            </a>
          ))}
          <span className="u-label rounded-full border border-line px-3 py-1.5 text-graphite">
            2027
          </span>
        </nav>

        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          aria-controls="menu-mobile"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line md:hidden"
        >
          <span className="sr-only">{aberto ? "Fechar menu" : "Abrir menu"}</span>
          <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
            <path
              d={aberto ? "M2 2 L16 10 M16 2 L2 10" : "M0 1 H18 M0 6 H18 M0 11 H18"}
              stroke="currentColor"
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <div
        id="menu-mobile"
        inert={!aberto}
        className={`overflow-hidden border-t border-line bg-paper transition-[max-height] duration-500 md:hidden ${
          aberto ? "max-h-80" : "max-h-0 border-t-transparent"
        }`}
      >
        <nav aria-label="Principal (móvel)" className="flex flex-col px-5 py-2 sm:px-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setAberto(false)}
              className="border-b border-line py-4 text-[0.95rem] font-medium text-ink last:border-b-0"
            >
              {l.texto}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
