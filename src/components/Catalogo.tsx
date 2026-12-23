import {useTexto} from "./Texto";
import "./Catalogo.css";
import { memo, useState, type CSSProperties } from "react";
import { mt, type Produto } from "../data/catalogo";
import { ImagemProduto } from "./ImagemProduto";
import { img } from "../data/imagens";
import { useSecaoAtiva } from "../hooks/useReveal";
import { useDados } from "../data/publicacao";

function Preco({ grupos }: { grupos: Produto["faixas"] }) {
  const valores = grupos.map((f) => f.price);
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

function NumeracaoSapatos({ grupos }: { grupos: Produto["faixas"] }) {
  return (
    <div className="grid gap-3">
      {grupos.map(({ label, price, pares, europeus }) => (
        <div key={label} className="overflow-hidden rounded-xl border border-line bg-paper">
          <table className="w-full table-fixed text-center text-sm @2xl:text-base">
            <caption className="u-num border-b border-line bg-paper-2 px-3 py-2 text-right text-lg font-medium text-zg-ink">
              {mt(price)}
            </caption>
            {europeus ? (
              <tbody className="divide-y divide-line">
                <tr>
                  <th scope="row" className="w-20 px-2 py-3 text-left text-xs font-medium">Original</th>
                  <td className="u-num px-2 py-3 text-left">{label}</td>
                </tr>
                <tr className="bg-zg-deep/5 text-zg-deep">
                  <th scope="row" className="px-2 py-3 text-left text-xs font-medium">Europeia</th>
                  <td className="u-num px-2 py-3 text-left font-semibold">{europeus}</td>
                </tr>
              </tbody>
            ) : <tbody className="divide-y divide-line">
              <tr>
                <th scope="row" className="w-20 px-2 py-2 text-left text-xs font-medium @xl:w-28 @xl:px-4 @xl:text-sm">
                  Original
                </th>
                {pares?.map(([original, eu]) => (
                  <th key={eu} scope="col" className="u-num border-l border-line py-2 font-medium">
                    {original}
                  </th>
                ))}
              </tr>
              <tr className="bg-zg-deep/5 text-zg-deep">
                <th scope="row" className="px-2 py-2 text-left text-xs font-medium @xl:px-4 @xl:text-sm">
                  Europeia
                </th>
                {pares?.map(([, eu]) => (
                  <td key={eu} className="u-num border-l border-line py-2 font-semibold">{eu}</td>
                ))}
              </tr>
            </tbody>}
          </table>
        </div>
      ))}
    </div>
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
  const { categorias } = useDados();
  const {props}=useTexto();
  const [aberto, setAberto] = useState(false);
  const detalhe = `${consulta ? "consulta" : "det"}-${p.id}`;
  const grupos = faixa ? p.faixas.filter((f) => f.label === faixa) : p.faixas;

  const semTamanhos = grupos.every((f) => f.label === null);

  if (!consulta && p.categoria === "acessorios") {
    return (
      <li className="flex flex-col rounded-xl border border-line bg-white/60 p-3 sm:p-5">
        <ImagemProduto id={p.id} />
        <h4 {...props("art-"+p.id)} className="font-display text-base font-semibold tracking-tight sm:text-xl">{p.nome}</h4>
        <p className="mt-auto pt-2 text-sm text-graphite">Preço unitário</p>
        <Preco grupos={grupos} />
      </li>
    );
  }

  const conteudo = (
    <>
      <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
        <span {...props("art-"+p.id)} className="font-display text-[1.0625rem] leading-tight text-balance font-semibold tracking-[-0.02em] text-ink sm:text-xl">
          {p.nome}
        </span>
        {consulta && (
          <span className="u-label text-graphite">
            {faixa ?? categorias.find((c) => c.id === p.categoria)?.nome}
          </span>
        )}
      </span>

      <span className="flex min-w-0 items-center justify-between gap-3 sm:gap-6">
        <span className="min-w-0 text-left text-[0.9375rem] sm:text-lg @2xl:text-right">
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
    <li className="@container border-b border-line">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-controls={detalhe}
        className="group flex w-full items-center gap-4 py-5 text-left transition-colors duration-300 hover:bg-paper-2/70 sm:gap-8 sm:py-6"
      >
        <ImagemProduto id={p.id} miniatura />
        <span className="grid min-w-0 flex-1 grid-cols-1 items-center gap-2 @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:gap-6">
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
          <div className="fade-up pb-7 @max-xl:[&>div:first-child]:mx-auto @xl:grid @xl:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] @xl:gap-5">
            <ImagemProduto id={p.id} />
            <div className="min-w-0">
              {p.categoria === "sapatos" ? (
                <NumeracaoSapatos grupos={grupos} />
              ) : semTamanhos ? (
                <div className="border border-line bg-paper px-5 py-4">
                  <p className="u-label mb-2 text-graphite">
                    {p.categoria === "acessorios" ? "Preço unitário" : "Preços em MT"}
                  </p>
                  <Preco grupos={grupos} />
                </div>
              ) : (
                <dl
                  className={`grid gap-px border border-line bg-line ${
                    grupos.length === 3 ? "@3xl:grid-cols-3" : grupos.length > 1 ? "@2xl:grid-cols-2" : ""
                  }`}
                >
                  {grupos.map((f) => (
                    <div key={f.label} className="flex flex-wrap items-center justify-between gap-2 bg-paper px-4 py-3 @2xl:block @2xl:py-4">
                      <dt className="u-label text-graphite">{f.label}</dt>
                      <dd className="u-num whitespace-nowrap text-xl font-medium tracking-tight text-zg-ink @2xl:mt-2 @2xl:text-2xl">
                        {mt(f.price)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

const Categoria = memo(function Categoria({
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
  const { produtos, categorias } = useDados();
  const {props}=useTexto();
  const { tom, acento, foto } = categorias[indice];
  const lista = produtos.filter((p) => p.categoria === id);
  const invertido = indice % 2 === 1;

  return (
    <section id={id} style={{ "--tom": tom, "--acento": acento } as CSSProperties} className="categoria scroll-mt-32 pt-12 lg:scroll-mt-24 lg:pt-16">
      <div className="categoria-fundo" aria-hidden="true">
        <svg className="categoria-onda" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path fill="currentColor" d="M0 68 C240 160 430 -50 780 30 S1190 126 1440 42 V120 H0Z" />
        </svg>
      </div>
      <div className="grid gap-7 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className={`categoria-tema reveal lg:col-span-6 ${invertido ? "lg:order-2" : ""}`}>
          <p className="u-label flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--acento)]">
            <span className="u-num">{num}</span>
            <span className="h-px w-6 bg-current" aria-hidden="true" />
            {lista.length} {lista.length === 1 ? "referência" : "referências"}
          </p>
          <h3 {...props("nome-"+id)} className="u-display mt-4 text-[clamp(2rem,5.5vw,3.25rem)] text-[var(--acento)]">{nome}</h3>
          <p {...props("resumo-"+id)} className="mt-4 max-w-[46ch] text-[0.975rem] leading-relaxed text-graphite">{resumo}</p>
        </div>

        <figure className={`categoria-capa reveal lg:col-span-6 ${invertido ? "lg:order-1" : ""}`}>
          <div className="overflow-clip rounded-xl">
            <img
              src={foto ?? img(imagem)}
              alt={legenda}
              width={1128}
              height={752}
              loading="lazy"
              fetchPriority="low"
              decoding="async"
              className="aspect-[3/2] h-auto w-full bg-paper-2 object-cover"
            />
          </div>
          <figcaption className="u-label mt-3 text-balance leading-relaxed text-graphite">{legenda}</figcaption>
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
});

export function Catalogo() {
  const { ids: idsCategorias, categorias } = useDados();
  const {props,txt}=useTexto();
  const ativa = useSecaoAtiva(idsCategorias);

  return (
    <section id="catalogo" className="scroll-mt-16 pt-16 sm:pt-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <header className="catalog-title reveal">
          <p {...props("etiqueta")} className="u-label text-zg-ink">{txt("etiqueta")}</p>
          <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-end">
            <h2 {...props("titulo")} className="u-display text-[clamp(2.25rem,6vw,4.5rem)] lg:col-span-7">{txt("titulo")}</h2>
            <p {...props("descricao")} className="max-w-[46ch] text-[0.975rem] leading-relaxed text-graphite lg:col-span-5">
              {txt("descricao")}
            </p>
          </div>
        </header>

        {/* Filtros por categoria — móvel */}
        <div className="sticky top-14 z-40 -mx-5 mt-6 border-b border-line bg-paper px-5 py-3 sm:-mx-8 sm:top-16 sm:px-8 lg:hidden">
          <select
            aria-label="Ir para a categoria"
            className="min-h-11 w-full rounded-xl border border-line bg-paper px-3 text-base font-medium text-ink"
            value={ativa}
            onChange={(event) => { window.location.hash = event.target.value; }}
          >
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.num} · {c.nome}</option>
            ))}
          </select>
        </div>

        <div className="categorias lg:grid lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-12">
          {/* Índice lateral */}
          <aside className="relative z-10 hidden pt-16 lg:block">
            <nav className="sticky top-28" aria-label="Índice de categorias">
              <p {...props("indice")} className="u-label border-b border-line pb-3 text-graphite">{txt("indice")}</p>
              <ol className="mt-3">
                {categorias.map((c) => {
                  const on = ativa === c.id;
                  return (
                    <li key={c.id}>
                      <a
                        href={`#${c.id}`}
                        aria-current={on ? "true" : undefined}
                        className={`flex items-baseline gap-3 border-l-2 py-2 pl-3 text-[0.875rem] transition-colors duration-300 ${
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
          <div className="min-w-0">
            {categorias.map((c, i) => (
              <Categoria key={c.id} {...c} indice={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
