import { useState } from "react";
import { categorias, mt, produtos, resumoValidacao, type Produto } from "../data/catalogo";
import { ImagemProduto } from "./ImagemProduto";
import { img } from "../data/imagens";
import { useSecaoAtiva } from "../hooks/useReveal";

const idsCategorias = categorias.map((c) => c.id);

function Preco({ grupos }: { grupos: Produto["faixas"] }) {
  const valores = grupos.map((f) => f.price).filter((v): v is number => v !== null);
  if (!valores.length) {
    return <span className="u-label text-graphite">Por confirmar</span>;
  }
  if (grupos.every((f) => f.label === null)) {
    return (
      <span className="u-num flex flex-wrap gap-x-2 font-medium text-ink">
        {valores.map((v, i) => (
          <span key={i} className="whitespace-nowrap">
            {i > 0 && "· "}
            {mt(v)}
          </span>
        ))}
      </span>
    );
  }
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  return (
    <span className="u-num font-medium text-ink">{min === max ? mt(min) : `${mt(min)} – ${mt(max)}`}</span>
  );
}

export function LinhaProduto({
  p,
  consulta = false,
  faixa,
}: {
  p: Produto;
  consulta?: boolean;
  faixa?: string | null;
}) {
  const [aberto, setAberto] = useState(false);
  const detalhe = `${consulta ? "consulta" : "det"}-${p.id}`;
  const grupos = faixa ? p.faixas.filter((f) => f.label === faixa) : p.faixas;

  const semTamanhos = grupos.every((f) => f.label === null);

  if (!consulta && p.categoria === "acessorios") {
    return (
      <li className="flex flex-col rounded-xl border border-line bg-white/60 p-3 sm:p-5">
        <ImagemProduto id={p.id} />
        <h4 className="font-display text-base font-semibold tracking-tight sm:text-xl">{p.nome}</h4>
        <p className="mt-auto pt-2 text-sm text-graphite">Preço unitário</p>
        <Preco grupos={grupos} />
      </li>
    );
  }

  const conteudo = (
    <>
      <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
        <span className="font-display text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink sm:text-xl">
          {p.nome}
        </span>
        {consulta && (
          <span className="u-label text-graphite">
            {faixa ?? categorias.find((c) => c.id === p.categoria)?.nome}
          </span>
        )}
        {p.pendencia && (
          <span className="u-label text-zg-ink">{semTamanhos ? "Tamanhos por confirmar" : "Em revisão"}</span>
        )}
      </span>

      <span className="flex items-center gap-4 sm:gap-6">
        <span className="text-right text-[0.9375rem] sm:text-lg">
          <Preco grupos={grupos} />
        </span>
        <svg
          width="12"
          height="8"
          viewBox="0 0 12 8"
          aria-hidden="true"
          className={`shrink-0 text-graphite transition-transform duration-500 ${aberto ? "rotate-180" : ""}`}
        >
          <path
            d="M1 1.5 L6 6.5 L11 1.5"
            stroke="currentColor"
            strokeWidth="1.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </>
  );

  return (
    <li className="border-b border-line">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-controls={detalhe}
        className="group flex w-full items-center gap-4 py-5 text-left transition-colors duration-300 hover:bg-paper-2/70 sm:gap-8 sm:py-6"
      >
        <ImagemProduto id={p.id} miniatura />
        <span className="grid min-w-0 flex-1 items-baseline gap-2 sm:grid-cols-[1fr_auto] sm:gap-8">
          {conteudo}
        </span>
      </button>
      <div
        id={detalhe}
        aria-hidden={!aberto}
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
          aberto ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="fade-up pb-7 sm:grid sm:grid-cols-[minmax(0,12rem)_1fr] sm:gap-6">
            <ImagemProduto id={p.id} />
            <div className="min-w-0">
              {semTamanhos ? (
                <div className="border border-line bg-paper px-5 py-4">
                  <p className="u-label mb-2 text-graphite">
                    {p.categoria === "acessorios" ? "Preço unitário" : "Preços em MT"}
                  </p>
                  <Preco grupos={grupos} />
                </div>
              ) : (
                <dl
                  className={`grid gap-px border border-line bg-line ${
                    grupos.length === 3 ? "md:grid-cols-3" : grupos.length > 1 ? "sm:grid-cols-2" : ""
                  }`}
                >
                  {grupos.map((f) => (
                    <div key={f.label} className="bg-paper px-5 py-4">
                      <dt className="u-label text-graphite">{f.label}</dt>
                      <dd
                        className={`u-num mt-2 text-2xl font-medium tracking-tight ${
                          f.price === null ? "text-graphite" : "text-zg-ink"
                        }`}
                      >
                        {f.price === null ? "Por confirmar" : mt(f.price)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {p.pendencia && (
                <p className="mt-3 max-w-[70ch] border-l-2 border-zg pl-4 text-sm leading-relaxed text-graphite">
                  {p.pendencia}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

function Categoria({
  id,
  num,
  nome,
  imagem,
  legenda,
  resumo,
  indice,
}: {
  id: string;
  num: string;
  nome: string;
  imagem: string;
  legenda: string;
  resumo: string;
  indice: number;
}) {
  const lista = produtos.filter((p) => p.categoria === id);
  const invertido = indice % 2 === 1;

  return (
    <section id={id} className="scroll-mt-24 border-t border-line pt-12 first:border-t-0 lg:pt-16">
      <div className="grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-10">
        <div className={`reveal lg:col-span-6 ${invertido ? "lg:order-2" : ""}`}>
          <p className="u-label flex flex-wrap items-center gap-x-3 gap-y-1 text-zg-ink">
            <span className="u-num">{num}</span>
            <span className="h-px w-6 bg-zg" aria-hidden="true" />
            {lista.length} {lista.length === 1 ? "referência" : "referências"}
          </p>
          <h3 className="u-display mt-4 text-[clamp(2rem,5.5vw,3.25rem)] text-ink">{nome}</h3>
          <p className="mt-4 max-w-[46ch] text-[0.975rem] leading-relaxed text-graphite">{resumo}</p>
        </div>

        <figure className={`reveal lg:col-span-6 ${invertido ? "lg:order-1" : ""}`}>
          <img
            src={img(imagem)}
            alt={legenda.replace(" · referência visual", "")}
            width={1400}
            height={933}
            loading="lazy"
            decoding="async"
            className="h-[220px] w-full bg-paper-2 object-cover sm:h-[300px] lg:h-[360px]"
          />
          <figcaption className="u-label mt-3 text-graphite">{legenda}</figcaption>
        </figure>
      </div>

      <ul
        className={
          id === "acessorios"
            ? "mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4"
            : "mt-9 border-t border-line"
        }
      >
        {lista.map((p) => (
          <LinhaProduto key={p.id} p={p} />
        ))}
      </ul>
    </section>
  );
}

export function Catalogo() {
  const ativa = useSecaoAtiva(idsCategorias);

  return (
    <section id="catalogo" className="scroll-mt-16 pt-16 sm:pt-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <header className="reveal">
          <p className="u-label text-zg-ink">Catálogo</p>
          <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-end">
            <h2 className="u-display text-[clamp(2.25rem,6vw,4.5rem)] lg:col-span-7">Modelos e preços.</h2>
            <p className="max-w-[46ch] text-[0.975rem] leading-relaxed text-graphite lg:col-span-5">
              Selecione um modelo para ver os tamanhos e preços em meticais. A cotação de 2027 é uma
              transcrição provisória. Confirme os dados em revisão com a loja.
            </p>
          </div>
        </header>

        {/* Estado da transcrição */}
        <div className="reveal mt-9 flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-line py-4">
          <span className="u-label text-graphite">Estado da transcrição</span>
          <span className="flex items-center gap-2 text-[0.875rem] text-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-zg-green" aria-hidden="true" />
            <span className="u-num">{resumoValidacao.total}</span> referências
          </span>
          <span className="flex items-center gap-2 text-[0.875rem] text-graphite">
            <span className="h-1.5 w-1.5 rounded-full bg-zg" aria-hidden="true" />
            <span className="u-num">{resumoValidacao.pendentes}</span> em revisão
          </span>
          <a
            href="#validacao"
            onClick={() => {
              const d = document.getElementById("validacao") as HTMLDetailsElement | null;
              if (d) d.open = true;
            }}
            className="ml-auto text-[0.875rem] font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-zg"
          >
            Relatório de validação
          </a>
        </div>

        {/* Filtros por categoria — móvel */}
        <div className="sticky top-14 z-40 -mx-5 mt-6 border-b border-line bg-paper/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:top-16 sm:px-8 lg:hidden">
          <div className="flex gap-2 overflow-x-auto pb-1" role="list">
            {categorias.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                role="listitem"
                className={`u-label shrink-0 rounded-full border px-3.5 py-2 transition-colors ${
                  ativa === c.id ? "border-ink bg-ink text-paper" : "border-line text-graphite"
                }`}
              >
                {c.num} {c.nome}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 lg:grid lg:grid-cols-[190px_1fr] lg:gap-12">
          {/* Índice lateral */}
          <aside className="hidden lg:block">
            <nav className="sticky top-28" aria-label="Índice de categorias">
              <p className="u-label border-b border-line pb-3 text-graphite">Índice</p>
              <ol className="mt-3">
                {categorias.map((c) => {
                  const on = ativa === c.id;
                  return (
                    <li key={c.id}>
                      <a
                        href={`#${c.id}`}
                        aria-current={on ? "true" : undefined}
                        className={`flex items-baseline gap-3 border-l-2 py-2 pl-3 text-[0.875rem] transition-all duration-300 ${
                          on
                            ? "border-zg font-semibold text-ink"
                            : "border-transparent text-graphite hover:border-line hover:text-ink"
                        }`}
                      >
                        <span className="u-num text-[0.6875rem] text-graphite">{c.num}</span>
                        <span>{c.nome}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </aside>

          {/* Secções */}
          <div className="space-y-0">
            {categorias.map((c, i) => (
              <Categoria key={c.id} {...c} indice={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
