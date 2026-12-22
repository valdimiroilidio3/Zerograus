import appleMaps from "../assets/icons/apple-maps.webp";
import googleMaps from "../assets/icons/google-maps.webp";
import telefone from "../assets/icons/telefone.webp";
import whatsapp from "../assets/icons/whatsapp.webp";
import loja from "../assets/images/loja.webp";
import { contactos, produtos } from "../data/catalogo";
import { Logo } from "./Logo";

const acaoContacto =
  "grid size-11 place-items-center transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95 focus-visible:outline-orange-400";

function Morada({ morada }: { morada: string }) {
  const local = encodeURIComponent(`${contactos.marca}, ${morada}`);
  const mapas = [
    {
      nome: "Google Maps",
      icone: googleMaps,
      url: `https://www.google.com/maps/search/?api=1&query=${local}`,
    },
    { nome: "Apple Maps", icone: appleMaps, url: `https://maps.apple.com/?q=${local}` },
  ];
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <span className="max-w-[30ch] text-sm sm:text-base">{morada}</span>
      <div className="flex shrink-0 gap-2">
        {mapas.map(({ nome, icone, url }) => (
          <a
            key={nome}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Abrir ${morada} no ${nome}`}
            title={nome}
            className={acaoContacto}
          >
            <img src={icone} width="36" height="36" alt="" />
          </a>
        ))}
      </div>
    </li>
  );
}

function Telefone({ numero }: { numero: string }) {
  const internacional = `258${numero.replace(/\s/g, "")}`;
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-2">
      <span className="u-num whitespace-nowrap text-base sm:text-lg">{numero}</span>
      <div className="flex shrink-0 gap-2">
        <a
          href={`https://wa.me/${internacional}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp: conversar com ${numero}`}
          className={acaoContacto}
        >
          <img src={whatsapp} width="36" height="36" alt="" />
        </a>
        <a
          href={`tel:+${internacional}`}
          aria-label={`Ligar para ${numero}`}
          className={acaoContacto}
        >
          <img src={telefone} width="36" height="36" alt="" />
        </a>
      </div>
    </li>
  );
}

export function Rodape() {
  return (
    <footer id="contactos" className="scroll-mt-16 bg-zg-deep text-paper">
      <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="reveal grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <a href="#topo" aria-label="Zero Graus Uniformes — início">
              <Logo variante="rodape" />
            </a>
            <img
              src={loja}
              alt="Fachada azul da Zero Graus Uniformes"
              width={680}
              height={510}
              loading="lazy"
              className="mt-6 w-full max-w-lg rounded-lg"
            />
          </div>

          <div className="space-y-10 lg:col-span-6">
            <div>
              <h2 className="u-label text-paper/75">Localização</h2>
              <ul className="mt-3 divide-y divide-white/15 border-y border-white/15">
                {contactos.moradas.map((morada) => (
                  <Morada key={morada} morada={morada} />
                ))}
              </ul>
            </div>
            <div>
              <h2 className="u-label text-paper/75">Contactos · +258</h2>
              <ul className="mt-3 divide-y divide-white/15 border-y border-white/15">
                {contactos.telefones.map((numero) => (
                  <Telefone key={numero} numero={numero} />
                ))}
              </ul>
            </div>
            <p className="text-sm text-paper/75">{contactos.cotacao} · Preços em meticais (MT)</p>
          </div>
        </div>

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
          <span className="u-label ml-auto text-paper/50">{produtos.length} referências · 2027</span>
        </nav>

        <p className="u-label mt-8 max-w-[80ch] leading-[1.9] text-paper/70">
          Zero Graus Serviços, EI — Prestação de serviços e uniformes.
          <br />
          Imagens ilustrativas. Os acabamentos podem variar consoante o modelo.
        </p>
      </div>
    </footer>
  );
}
