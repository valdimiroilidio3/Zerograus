import { categorias, resumoValidacao } from "../data/catalogo";
import { heroImg } from "../data/imagens";

export function Hero() {
  return (
    <section id="topo" className="relative pt-14 sm:pt-16">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-end gap-10 pb-10 pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-8 lg:pb-16 lg:pt-24">
          {/* Texto */}
          <div className="lg:col-span-7 lg:pr-6">
            <p className="u-label flex items-center gap-3 text-zg-ink reveal">
              <span className="inline-block h-px w-8 bg-zg" aria-hidden="true" />
              Catálogo oficial · 2027
            </p>

            <h1 className="u-display mt-6 text-[clamp(2.6rem,9vw,6.5rem)] reveal">
              Uniformes que
              <br />
              representam<span className="text-zg">.</span>
            </h1>

            <p className="mt-7 max-w-[52ch] text-[1.0625rem] leading-relaxed text-graphite reveal sm:text-lg">
              Descubra a coleção de uniformes escolares e desportivos Zero Graus. Consulte os
              modelos, explore os tamanhos e conheça os preços oficiais para 2027.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4 reveal">
              <a
                href="#catalogo"
                className="group inline-flex items-center gap-3 rounded-full bg-ink px-7 py-4 text-[0.9375rem] font-medium text-paper transition-all duration-300 hover:bg-zg-deep"
              >
                Explorar catálogo
                <svg
                  width="16"
                  height="12"
                  viewBox="0 0 16 12"
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-y-0.5"
                >
                  <path
                    d="M8 0v10M3 6l5 5 5-5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <a
                href="#tamanhos"
                className="text-[0.9375rem] font-medium text-ink underline decoration-line underline-offset-[6px] transition-colors hover:decoration-zg"
              >
                Consultar tamanhos e preços
              </a>
            </div>
          </div>

          {/* Imagem */}
          <figure className="relative lg:col-span-5">
            <div className="relative overflow-hidden bg-paper-2">
              <img
                src={heroImg}
                alt="Coleção de uniformes escolares Zero Graus: saia, calça, camisa, polo, pulôver e sapato escolar"
                width={1400}
                height={933}
                loading="eager"
                decoding="async"
                className="h-[280px] w-full object-cover object-center sm:h-[400px] lg:h-[540px]"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-paper/45 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>
            <figcaption className="u-label mt-3 flex items-center justify-between text-graphite">
              <span>Coleção 2027</span>
              <span className="text-graphite/70">Imagem de referência</span>
            </figcaption>
          </figure>
        </div>

        {/* Faixa de dados */}
        <dl className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4 reveal">
          {[
            [String(categorias.length), "Categorias"],
            [String(resumoValidacao.total), "Linhas de produto"],
            ["MT", "Preços em meticais"],
            ["2027", "Cotação oficial"],
          ].map(([valor, rotulo]) => (
            <div key={rotulo} className="bg-paper px-5 py-6 sm:px-6 sm:py-7">
              <dt className="u-label text-graphite">{rotulo}</dt>
              <dd className="u-num mt-2 text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                {valor}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
