import { Search, X } from "lucide-react";
import { useRef, useState } from "react";
import { categorias, faixasDisponiveis, produtos } from "../data/catalogo";

import { LinhaProduto } from "./Catalogo";

function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]/g, "");
}

const indice = produtos.map((produto) => ({
  produto,
  nome: normalizar(produto.nome),
  categoria: normalizar(categorias.find((c) => c.id === produto.categoria)?.nome ?? ""),
}));

export function Consulta() {
  const [faixa, setFaixa] = useState<string | null>(null);
  const [termo, setTermo] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const busca = useRef<HTMLInputElement>(null);
  const palavras = termo
    .replace(/\be\.?f\b\.?/gi, "Educação Física")
    .split(/\s+/)
    .map(normalizar)
    .filter(Boolean);
  const pesquisando = palavras.length > 0;
  const modelos = indice.filter(({ produto }) => !categoriaId || produto.categoria === categoriaId);
  const tamanhos = faixasDisponiveis.filter((label) =>
    modelos.some(({ produto }) => produto.faixas.some((f) => f.label === label)),
  );
  const resultados = pesquisando
    ? modelos.filter(
        ({ produto, nome, categoria }) =>
          palavras.every((parte) => nome.includes(parte) || categoria.includes(parte)) &&
          (!faixa || produto.faixas.some((f) => f.label === faixa)),
      )
    : [];

  function limpar() {
    setTermo("");
    setCategoriaId("");
    setFaixa(null);
  }

  return (
    <>
      <button
        type="button"
        className="nav-close-btn"
        aria-label="Pesquisar no catálogo"
        aria-haspopup="dialog"
        aria-controls="pesquisa"
        onClick={() => {
          dialog.current?.showModal();
          busca.current?.focus();
        }}
      >
        <Search aria-hidden="true" size={23} strokeWidth={1.7} />
      </button>
      <dialog
        id="pesquisa"
        ref={dialog}
        aria-label="Pesquisar no catálogo"
        onClose={limpar}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="fixed inset-x-0 top-3 mx-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1rem)] max-w-3xl overflow-y-auto overscroll-contain rounded-2xl bg-paper text-ink shadow-2xl backdrop:bg-slate-950/45 backdrop:backdrop-blur-sm sm:top-[8dvh] sm:max-h-[84dvh] sm:rounded-3xl"
      >
        <div className="px-4 pb-5 sm:px-8 sm:pb-7">
          <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-paper py-3 sm:gap-4 sm:py-5">
            <Search aria-hidden="true" size={22} strokeWidth={1.7} className="shrink-0 text-zg-deep" />
            <input
              ref={busca}
              id="busca"
              aria-label="Pesquisar modelo"
              autoComplete="off"
              type="search"
              value={termo}
              onChange={(event) => setTermo(event.target.value)}
              placeholder="Artigo ou categoria"
              className="min-h-11 min-w-0 flex-1 bg-transparent text-base focus-visible:outline-zg-deep placeholder:text-graphite sm:text-xl"
            />
            <button type="button" className="nav-close-btn" aria-label="Fechar pesquisa" onClick={() => dialog.current?.close()}>
              <X size={23} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4 grid gap-2 min-[540px]:grid-cols-2 sm:gap-4">
            <label className="min-w-0">
              <span className="u-label text-graphite">Categoria</span>
              <select
                value={categoriaId}
                onChange={(event) => {
                  setCategoriaId(event.target.value);
                  setFaixa(null);
                }}
                className="mt-2 min-h-11 w-full truncate rounded-xl border border-line bg-white px-2 text-base sm:px-3"
              >
                <option value="">Todas</option>
                {categorias.map(({ id, nome }) => <option key={id} value={id}>{nome}</option>)}
              </select>
            </label>
            <label className="min-w-0">
              <span className="u-label text-graphite">Tamanho</span>
              <select
                id="filtros-tamanho"
                value={faixa ?? ""}
                disabled={!tamanhos.length}
                onChange={(event) => setFaixa(event.target.value || null)}
                className="mt-2 min-h-11 w-full truncate rounded-xl border border-line bg-white px-2 text-base disabled:text-graphite sm:px-3"
              >
                <option value="">{tamanhos.length ? "Todos" : "Sem tamanho"}</option>
                {tamanhos.map((label) => <option key={label}>{label}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-sm">
            <p role="status" className="text-graphite">
              {pesquisando
                ? `${resultados.length} ${resultados.length === 1 ? "resultado" : "resultados"}`
                : "Escreva para ver os artigos."}
            </p>
            {(termo || categoriaId || faixa) && (
              <button type="button" className="min-h-11 font-medium text-zg-ink" onClick={() => {
                limpar();
                busca.current?.focus();
              }}>Limpar</button>
            )}
          </div>
          {pesquisando && (resultados.length ? (
            <ul className="border-t border-line">
              {resultados.map(({ produto }) => (
                <LinhaProduto key={produto.id} p={produto} consulta faixa={faixa} />
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-graphite">
              Nenhum artigo encontrado. Experimente outro termo{faixa || categoriaId ? " ou limpe os filtros" : ""}.
            </p>
          ))}
        </div>
      </dialog>
    </>
  );
}
