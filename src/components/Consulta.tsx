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
  const [aberto, setAberto] = useState(false);
  const busca = useRef<HTMLInputElement>(null);
  const palavras = termo
    .replace(/\be\.?f\b\.?/gi, "Educação Física")
    .split(/\s+/)
    .map(normalizar)
    .filter(Boolean);
  const pesquisando = palavras.length > 0;
  const resultados = pesquisando
    ? indice.filter(
        ({ produto, nome, categoria }) =>
          palavras.every((parte) => nome.includes(parte) || categoria.includes(parte)) &&
          (!faixa || produto.faixas.some((f) => f.label === faixa)),
      )
    : [];

  return (
    <section id="tamanhos" className="scroll-mt-16 border-t border-line bg-paper-2/60">
      <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <header className="reveal grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="u-label text-zg-ink">Tamanhos e preços</p>
            <h2 className="u-display mt-5 text-[clamp(2.25rem,6vw,4.5rem)]">Encontre o seu modelo.</h2>
          </div>
          <p className="max-w-[46ch] text-[0.975rem] leading-relaxed text-graphite lg:col-span-5">
            Escreva o nome do artigo ou da categoria. Use os filtros para escolher o tamanho.
          </p>
        </header>

        {/* Pesquisa */}
        <div className="reveal mt-10">
          <label htmlFor="busca" className="sr-only">
            Pesquisar modelo
          </label>
          <div className="flex items-center gap-3 border-b border-ink pb-3">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="text-graphite">
              <circle cx="7" cy="7" r="5.2" stroke="currentColor" strokeWidth="1.4" fill="none" />
              <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <input
              ref={busca}
              id="busca"
              autoComplete="off"
              type="search"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Saia xadrez, calça, polo bordada…"
              className="min-w-0 flex-1 bg-transparent font-display text-lg font-medium tracking-tight text-ink placeholder:font-sans placeholder:text-[0.95rem] placeholder:font-normal placeholder:tracking-normal placeholder:text-graphite/70 focus:outline-none sm:text-xl"
            />
            {termo && (
              <button
                type="button"
                onClick={() => {
                  setTermo("");
                  busca.current?.focus();
                }}
                className="u-label text-graphite transition-colors hover:text-ink"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-expanded={aberto}
            aria-controls="filtros-tamanho"
            onClick={() => setAberto(!aberto)}
            className="inline-flex items-center gap-3 rounded-full border border-ink px-5 py-3 text-sm font-medium transition-colors hover:bg-paper aria-expanded:bg-ink aria-expanded:text-paper"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M2 6h3m4 0h9M2 14h9m4 0h3" />
              <circle cx="7" cy="6" r="2" />
              <circle cx="13" cy="14" r="2" />
            </svg>
            Filtrar por tamanho
            <svg
              width="12"
              height="8"
              viewBox="0 0 12 8"
              fill="none"
              aria-hidden="true"
              className={`transition-transform ${aberto ? "rotate-180" : ""}`}
            >
              <path d="m1 1 5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
          {faixa && (
            <button
              type="button"
              aria-label={`Remover filtro de tamanho ${faixa}`}
              onClick={() => setFaixa(null)}
              className="inline-flex items-center gap-3 rounded-full bg-paper px-4 py-2 text-sm text-zg-ink"
            >
              {faixa}{" "}
              <span aria-hidden="true" className="text-lg">
                ×
              </span>
            </button>
          )}
        </div>

        <div id="filtros-tamanho" hidden={!aberto} className="mt-5">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Faixas de tamanho">
            <button
              type="button"
              onClick={() => setFaixa(null)}
              aria-pressed={faixa === null}
              className={`u-label min-h-11 max-w-full rounded-full border px-4 py-2.5 transition-colors duration-300 ${
                faixa === null
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-paper text-graphite hover:border-ink hover:text-ink"
              }`}
            >
              Todas
            </button>
            {faixasDisponiveis.map((f) => {
              const on = faixa === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFaixa(on ? null : f)}
                  aria-pressed={on}
                  className={`u-label min-h-11 max-w-full rounded-full border px-4 py-2.5 transition-colors duration-300 ${
                    on
                      ? "border-zg-ink bg-zg-ink text-paper"
                      : "border-line bg-paper text-graphite hover:border-ink hover:text-ink"
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        <p role="status" className="u-label text-graphite [&:not(:empty)]:mt-8">
          {pesquisando && `${resultados.length} ${resultados.length === 1 ? "resultado" : "resultados"}`}
        </p>
        {pesquisando && (
          <div className="mt-4 border-t border-ink">
            {resultados.length === 0 ? (
              <p className="py-8 text-center text-graphite">
                Nenhum artigo encontrado. Experimente outro termo
                {faixa ? " ou remova o filtro de tamanho" : ""}.
              </p>
            ) : (
              <ul>
                {resultados.map(({ produto }) => (
                  <LinhaProduto key={produto.id} p={produto} consulta faixa={faixa} />
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
