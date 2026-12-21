import { useMemo, useState } from "react";
import { categorias, faixasDisponiveis, mt, produtos } from "../data/catalogo";

const nomeCategoria = (id: string) => categorias.find((c) => c.id === id)?.nome ?? "";

export function Consulta() {
  const [faixa, setFaixa] = useState<string | null>(null);
  const [termo, setTermo] = useState("");

  const resultados = useMemo(() => {
    const t = termo.trim().toLowerCase();
    return produtos.filter((p) => {
      const okTermo =
        !t ||
        p.nome.toLowerCase().includes(t) ||
        nomeCategoria(p.categoria).toLowerCase().includes(t);
      const okFaixa = !faixa || p.faixas.some((f) => f.label === faixa);
      return okTermo && okFaixa;
    });
  }, [faixa, termo]);

  const limpar = () => {
    setFaixa(null);
    setTermo("");
  };

  return (
    <section id="tamanhos" className="scroll-mt-16 border-t border-line bg-paper-2/60">
      <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <header className="reveal grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="u-label text-zg-ink">Tamanhos e preços</p>
            <h2 className="u-display mt-5 text-[clamp(2.25rem,6vw,4.5rem)]">
              Encontre a sua faixa.
            </h2>
          </div>
          <p className="max-w-[46ch] text-[0.975rem] leading-relaxed text-graphite lg:col-span-5">
            Escolha uma faixa de tamanho ou pesquise um modelo. A lista reorganiza-se
            imediatamente, apresentando sempre o preço associado à faixa correspondente.
          </p>
        </header>

        {/* Pesquisa */}
        <div className="reveal mt-10">
          <label htmlFor="busca" className="u-label text-graphite">
            Pesquisar modelo
          </label>
          <div className="mt-3 flex items-center gap-3 border-b border-ink pb-3">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="text-graphite">
              <circle cx="7" cy="7" r="5.2" stroke="currentColor" strokeWidth="1.4" fill="none" />
              <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <input
              id="busca"
              type="search"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Saia xadrez, calça, polo bordada…"
              className="w-full bg-transparent font-display text-lg font-medium tracking-tight text-ink placeholder:font-sans placeholder:text-[0.95rem] placeholder:font-normal placeholder:tracking-normal placeholder:text-graphite/70 focus:outline-none sm:text-xl"
            />
            {termo && (
              <button
                type="button"
                onClick={() => setTermo("")}
                className="u-label text-graphite transition-colors hover:text-ink"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* Faixas */}
        <div className="reveal mt-8">
          <p className="u-label text-graphite">Faixas de tamanho</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFaixa(null)}
              aria-pressed={faixa === null}
              className={`u-label rounded-full border px-4 py-2.5 transition-all duration-300 ${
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
                  className={`u-label rounded-full border px-4 py-2.5 transition-all duration-300 ${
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

        {/* Resultados */}
        <div className="reveal mt-10 border-t border-ink">
          <div className="flex items-baseline justify-between gap-4 py-4">
            <p className="u-label text-graphite">
              {resultados.length} {resultados.length === 1 ? "referência" : "referências"}
              {faixa ? ` · faixa ${faixa}` : ""}
            </p>
            {(faixa || termo) && (
              <button
                type="button"
                onClick={limpar}
                className="text-[0.875rem] font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-zg"
              >
                Repor filtros
              </button>
            )}
          </div>

          {resultados.length === 0 ? (
            <div className="border-t border-line px-1 py-14 text-center">
              <p className="font-display text-xl font-semibold tracking-tight text-ink">
                Nenhuma referência corresponde.
              </p>
              <p className="mx-auto mt-3 max-w-[46ch] text-[0.9375rem] text-graphite">
                Experimente outro termo ou consulte todas as faixas de tamanho disponíveis na
                tabela de 2027.
              </p>
              <button
                type="button"
                onClick={limpar}
                className="mt-6 rounded-full border border-ink px-6 py-3 text-[0.875rem] font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                Ver todo o catálogo
              </button>
            </div>
          ) : (
            <ul>
              {resultados.map((p) => {
                const f = faixa ? p.faixas.find((x) => x.label === faixa) : undefined;
                const valores = p.faixas.map((x) => x.price).filter((v): v is number => v !== null);
                const min = valores.length ? Math.min(...valores) : null;
                const max = valores.length ? Math.max(...valores) : null;

                return (
                  <li
                    key={p.id}
                    className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-line py-5 sm:gap-8"
                  >
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="font-display text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink sm:text-xl">
                          {p.nome}
                        </span>
                        {p.variante && (
                          <span className="u-label text-[0.6rem] text-graphite">{p.variante}</span>
                        )}
                      </p>
                      <p className="u-label mt-1.5 text-[0.62rem] text-graphite">
                        {nomeCategoria(p.categoria)}
                        {f
                          ? ` · ${f.label}`
                          : p.faixas.length
                            ? ` · ${p.faixas.map((x) => x.label).join(" · ")}`
                            : " · Preço único"}
                      </p>
                    </div>

                    <p className="shrink-0 text-right">
                      {f ? (
                        <span className="u-num text-xl font-medium text-zg-ink sm:text-2xl">
                          {f.price === null ? "Por confirmar" : mt(f.price)}
                        </span>
                      ) : typeof p.preco === "number" ? (
                        <span className="u-num text-xl font-medium text-zg-ink sm:text-2xl">
                          {mt(p.preco)}
                        </span>
                      ) : min !== null && max !== null ? (
                        <span className="u-num text-xl font-medium text-ink sm:text-2xl">
                          {min === max ? mt(min) : `${mt(min)} – ${mt(max)}`}
                        </span>
                      ) : (
                        <span className="u-label text-graphite">Por confirmar</span>
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <p className="u-label mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-graphite">
          <span className="h-1.5 w-1.5 rounded-full bg-zg-green" aria-hidden="true" />
          Valores lidos na tabela oficial · <span className="text-zg-ink">Por confirmar</span>{" "}
          indica linha ainda não transcrita
        </p>
      </div>
    </section>
  );
}
