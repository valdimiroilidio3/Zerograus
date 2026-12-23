import { useEffect, useRef, useState } from "react";
import { ArrowUpDown, Plus, X } from "lucide-react";
import type { Produto } from "../data/catalogo";
import { useDados } from "../data/publicacao";
import { Preco, TabelaPrecos } from "./Catalogo";
import { ImagemProduto } from "./ImagemProduto";
import { useTexto } from "./Texto";
import "./Vitrine.css";

function Ficha({ produto, fechar }: { produto: Produto; fechar: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { categorias } = useDados();
  const categoria = categorias.find((c) => c.id === produto.categoria);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="nome-modelo"
      className="ficha"
      onClose={fechar}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
    >
      <div className="relative grid grid-cols-2 items-center gap-9 p-9">
        <button
          className="absolute right-3 top-3 rounded-full p-2 hover:bg-paper-2"
          aria-label="Fechar detalhes"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <ImagemProduto id={produto.id} />
        <div className="@container min-w-0">
          <p className="u-label text-zg-ink">{categoria?.nome}</p>
          <h3 id="nome-modelo" className="u-display mb-5 mt-3 text-3xl">
            {produto.nome}
          </h3>
          {produto.faixas.some((f) => f.label) && (
            <p className="mb-3 text-sm text-graphite">
              Tamanhos e preços em meticais
            </p>
          )}
          <TabelaPrecos p={produto} grupos={produto.faixas} />
        </div>
      </div>
    </dialog>
  );
}

function minimo(p: Produto) {
  return Math.min(...p.faixas.map((f) => f.price));
}

export function Vitrine() {
  const { categorias, produtos, ids } = useDados();
  const { props, txt } = useTexto();
  const [filtro, filtrar] = useState(() => location.hash.slice(1));
  const [ordem, ordenar] = useState("");
  const [modelo, abrir] = useState<string>();
  const produto = produtos.find((p) => p.id === modelo);
  const ativo = ids.includes(filtro) ? filtro : "catalogo";

  // Os links do menu, os filtros e o histórico usam as mesmas âncoras.
  useEffect(() => {
    function atualizar() {
      const id = location.hash.slice(1);
      if (!id || id === "catalogo" || ids.includes(id)) filtrar(id);
    }
    window.addEventListener("hashchange", atualizar);
    return () => window.removeEventListener("hashchange", atualizar);
  }, [ids]);

  const lista = categorias.flatMap((c) =>
    ativo === "catalogo" || c.id === ativo
      ? produtos.filter((p) => p.categoria === c.id)
      : [],
  );
  if (ordem)
    lista.sort((a, b) => (minimo(a) - minimo(b)) * (ordem === "asc" ? 1 : -1));

  return (
    <section
      id="catalogo"
      className="vitrine scroll-mt-16"
      aria-labelledby="titulo-vitrine"
    >
      <header className="flex items-end justify-between gap-8">
        <div>
          <p {...props("etiqueta")} className="u-label text-zg-ink">
            {txt("etiqueta")}
          </p>
          <h2
            id="titulo-vitrine"
            {...props("titulo")}
            className="u-display mt-2"
          >
            {txt("titulo")}
          </h2>
        </div>
        <p
          {...props("descricao")}
          className="text-balance max-w-[44ch] text-right text-sm leading-relaxed text-graphite"
        >
          {txt("descricao")}
        </p>
      </header>
      <div className="my-5 flex items-center justify-between gap-4">
        <nav className="vitrine-filtros" aria-label="Filtrar por categoria">
          {[{ id: "catalogo", nome: "Todos" }, ...categorias].map(
            ({ id, nome }) => (
              <a
                key={id}
                href={`#${id}`}
                id={id === "catalogo" ? undefined : id}
                aria-current={ativo === id ? "true" : undefined}
              >
                {nome}
                {id === "catalogo" && ` (${produtos.length})`}
              </a>
            ),
          )}
        </nav>
        <label className="relative flex shrink-0 items-center text-sm font-medium">
          <ArrowUpDown
            className="pointer-events-none absolute"
            size={16}
            aria-hidden="true"
          />
          <select
            className="cursor-pointer appearance-none py-2 pl-6"
            aria-label="Ordenar por preço"
            value={ordem}
            onChange={(e) => ordenar(e.target.value)}
          >
            <option value="">Ordenar</option>
            <option value="asc">Menor preço</option>
            <option value="desc">Maior preço</option>
          </select>
        </label>
      </div>
      <ul className="grid grid-cols-4 gap-x-5 gap-y-10" aria-live="polite">
        {lista.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              className="vitrine-modelo"
              aria-haspopup="dialog"
              onClick={() => abrir(p.id)}
            >
              <div className="vitrine-foto">
                <ImagemProduto id={p.id} />
                <span>
                  <Plus size={19} aria-hidden="true" />
                </span>
              </div>
              <span
                {...props("art-" + p.id)}
                className="font-display text-lg font-semibold leading-tight tracking-tight"
              >
                {p.nome}
              </span>
              <Preco grupos={p.faixas} />
            </button>
          </li>
        ))}
      </ul>
      {produto && <Ficha produto={produto} fechar={() => abrir(undefined)} />}
    </section>
  );
}
