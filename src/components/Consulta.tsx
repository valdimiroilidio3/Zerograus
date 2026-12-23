import { X } from "lucide-react";
import GooeyInput from "@/components/ui/gooey-input";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDados } from "../data/publicacao";

import { LinhaProduto } from "./Catalogo";

function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]/g, "");
}

export function Consulta() {
  const { categorias, faixasDisponiveis, produtos } = useDados();
  const indice = useMemo(() => produtos.map((produto) => ({
    produto,
    nome: normalizar(produto.nome),
    categoria: normalizar(categorias.find((c) => c.id === produto.categoria)?.nome ?? ""),
  })), [produtos, categorias]);
  const [faixa, setFaixa] = useState<string | null>(null);
  const [termo, setTermo] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [aberta, setAberta] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberta) return;
    function fora(event: Event) {
      if (event.target instanceof Node && !raiz.current?.contains(event.target)) {
        setAberta(false);
        limpar();
      }
    }
    document.addEventListener("pointerdown", fora);
    document.addEventListener("focusin", fora);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("focusin", fora);
    };
  }, [aberta]);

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

  function fechar() {
    setAberta(false);
    limpar();
    raiz.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
  }

  return (
    <div ref={raiz} className="pesquisa-nav flex items-center gap-2" data-aberta={aberta}
      onKeyDown={(event) => {
        if (event.key === "Escape" && aberta && !event.defaultPrevented) fechar();
      }}>
      <GooeyInput
        open={aberta}
        onOpenChange={(open) => open ? setAberta(true) : fechar()}
        inputId="busca"
        controls="pesquisa"
        label="Pesquisar no catálogo"
        placeholder="Pesquisar"
        value={termo}
        onValueChange={setTermo}
        collapsedWidth={44}
        expandedWidth={330}
        expandedOffset={54}
        classNames={{
          buttonRow: aberta ? "bg-[#e7ebef]" : "bg-transparent",
          bubbleSurface: "bg-[#e7ebef]",
          root: aberta ? "max-w-[calc(100%-3.25rem)]" : undefined,
        }}
      />
      {aberta && (
        <button type="button" className="nav-close-btn shrink-0" aria-label="Fechar pesquisa" onClick={fechar}>
          <X size={22} strokeWidth={1.7} aria-hidden="true" />
        </button>
      )}
      <div id="pesquisa" hidden={!aberta} className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--bar-height))] overflow-y-auto overscroll-contain border-b border-black/10 bg-paper shadow-[0_16px_28px_-24px_#10284955]">
        <div className="mx-auto max-w-3xl px-5 py-4 sm:px-8 sm:py-6">
          <div className="grid gap-3 min-[540px]:grid-cols-2 sm:gap-5">
            <label className="min-w-0">
              <span className="u-label text-graphite">Categoria</span>
              <select
                value={categoriaId}
                onChange={(event) => {
                  setCategoriaId(event.target.value);
                  setFaixa(null);
                }}
                className="mt-1 min-h-11 w-full truncate rounded-full border border-black/10 bg-transparent px-3 text-base sm:px-4"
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
                raiz.current?.querySelector("input")?.focus();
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
      </div>
    </div>
  );
}
