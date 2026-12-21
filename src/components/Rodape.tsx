import loja from "../assets/images/loja.webp";
import { contactos, relatorioValidacao, resumoValidacao } from "../data/catalogo";
import { Logo } from "./Logo";

export function Rodape() {
  return (
    <footer id="contactos" className="scroll-mt-16 bg-zg-deep text-paper">
      <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="reveal grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <div className="inline-block rounded-lg bg-paper px-4 py-3">
              <Logo className="w-44 sm:w-52" />
            </div>
            <img
              src={loja}
              alt="Fachada azul da Zero Graus Uniformes"
              width={680}
              height={510}
              loading="lazy"
              className="mt-6 w-full max-w-lg rounded-lg"
            />
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-2">
            <div>
              <p className="u-label text-paper/55">Localização</p>
              {contactos.moradas.map((morada) => (
                <p key={morada} className="mt-3 max-w-[26ch]">
                  {morada}
                </p>
              ))}
            </div>
            <div>
              <p className="u-label text-paper/70">Cotação</p>
              <p className="mt-3">
                {contactos.cotacao}
                <br />
                Preços em meticais (MT)
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="u-label text-paper/70">Contactos telefónicos</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {contactos.telefones.map((t) => (
                  <li key={t} className="u-num">
                    <a className="hover:underline" href={`tel:+258${t.replace(/ /g, "")}`}>
                      {t}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Relatório interno de validação */}
        <details id="validacao" className="reveal mt-14 scroll-mt-24 border-t border-paper/20 pt-8">
          <summary className="u-label cursor-pointer list-none text-paper/70 transition-colors hover:text-paper">
            Relatório de validação de dados · {relatorioValidacao.length} linhas por confirmar
            <span className="ml-2 text-zg">＋</span>
          </summary>

          <div className="mt-6 overflow-hidden rounded-[2px] border border-paper/20">
            <div className="hidden grid-cols-[1.4fr_1fr_2fr] gap-4 border-b border-paper/20 bg-paper/5 px-5 py-3 sm:grid">
              <span className="u-label text-paper/55">Produto</span>
              <span className="u-label text-paper/55">Categoria</span>
              <span className="u-label text-paper/55">Motivo</span>
            </div>
            <ul>
              {relatorioValidacao.map((r) => (
                <li
                  key={r.id}
                  className="grid gap-1 border-b border-paper/10 px-5 py-4 last:border-b-0 sm:grid-cols-[1.4fr_1fr_2fr] sm:gap-4"
                >
                  <span className="text-[0.9375rem] font-medium text-paper">{r.produto}</span>
                  <span className="u-label text-paper/55">{r.categoria}</span>
                  <span className="text-[0.875rem] leading-relaxed text-paper/70">{r.motivo}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 max-w-[80ch] text-[0.875rem] leading-relaxed text-paper/70">
            Os preços cuja associação ao produto é incerta ficam por confirmar. Nos restantes casos, consulte
            a nota de revisão antes de escolher o tamanho.
          </p>
        </details>

        <nav
          aria-label="Rodapé"
          className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-paper/20 pt-8"
        >
          {[
            ["#topo", "Início"],
            ["#catalogo", "Catálogo"],
            ["#tamanhos", "Tamanhos e preços"],
            ["#contactos", "Contactos"],
          ].map(([href, texto]) => (
            <a
              key={href}
              href={href}
              className="text-[0.875rem] font-medium text-paper/80 transition-colors hover:text-zg"
            >
              {texto}
            </a>
          ))}
          <span className="u-label ml-auto text-paper/50">{resumoValidacao.total} referências · 2027</span>
        </nav>

        <p className="u-label mt-8 max-w-[80ch] leading-[1.9] text-paper/45">
          Fotografias de referência — imagens ilustrativas de categoria, a substituir por fotografia oficial
          da marca. Catálogo informativo: não representa uma loja online.
        </p>
      </div>
    </footer>
  );
}
