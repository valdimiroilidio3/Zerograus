import {useTexto} from "./Texto";
import {useState} from "react";
import { CatalogoOffline } from "./CatalogoOffline";
import { ArrowUp } from "lucide-react";
import appleMaps from "../assets/icons/apple-maps.webp";
import googleMaps from "../assets/icons/google-maps.webp";
import telefone from "../assets/icons/telefone.webp";
import whatsapp from "../assets/icons/whatsapp.webp";
import loja from "../assets/images/loja.webp";
import { useDados } from "../data/publicacao";
import { contactos as base } from "../data/catalogo";
import { Logo } from "./Logo";

const acaoContacto =
  "grid size-11 place-items-center transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95 focus-visible:outline-orange-400";

function Morada({ morada }: { morada: string }) {
  const [loja, ...endereco] = morada.split(", ");
  const local = encodeURIComponent(`${base.marca}, ${morada}`);
  const mapas = [
    {
      nome: "Google Maps",
      icone: googleMaps,
      url: `https://www.google.com/maps/search/?api=1&query=${local}`,
    },
    { nome: "Apple Maps", icone: appleMaps, url: `https://maps.apple.com/?q=${local}` },
  ];
  return (
    <li className="flex items-center justify-between gap-2 py-4">
      <div>
        <p className="font-semibold">{loja}</p>
        <p className="mt-1 text-sm leading-relaxed text-blue-100/80">{endereco.join(", ")}</p>
      </div>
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
            <img loading="lazy" src={icone} width="32" height="32" alt="" />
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
      <span className="whitespace-nowrap text-lg font-medium tracking-wide tabular-nums">{numero}</span>
      <div className="flex shrink-0 gap-2">
        <a
          href={`https://wa.me/${internacional}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp: conversar com ${numero}`}
          className={acaoContacto}
        >
          <img loading="lazy" src={whatsapp} width="32" height="32" alt="" />
        </a>
        <a
          href={`tel:+${internacional}`}
          aria-label={`Ligar para ${numero}`}
          className={acaoContacto}
        >
          <img loading="lazy" src={telefone} width="32" height="32" alt="" />
        </a>
      </div>
    </li>
  );
}

export function Rodape({ pronto }: { pronto: boolean }) {
  const { contactos, produtos, escola, ids } = useDados();
  const {props,txt,visual}=useTexto();
  const [todos,expandir]=useState(false);
  const limite=visual.limite||contactos.telefones.length;
  const outros=contactos.telefones.length-limite;
  return (
    <footer style={{background:visual.fundo}} id="contactos" className="scroll-mt-16 bg-linear-to-br from-zg-deep to-[#061932] text-paper">
      <div className="mx-auto max-w-[1400px] px-5 pt-10 pb-7 sm:px-8 lg:px-12 lg:pt-14">
        <div className="flex items-center justify-between gap-2 border-b border-white/20 pb-7 lg:pb-10">
          <a href="#topo" aria-label="Zero Graus Uniformes — início">
            <Logo variante="rodape" />
          </a>
          <a href="#topo" aria-label="Voltar ao topo" className="group flex items-center gap-3 text-sm font-medium">
            <span className="hidden sm:inline" {...props("voltar")}>{txt("voltar")}</span>
            <span className="grid size-11 place-items-center rounded-full border border-white/35 transition-colors group-hover:border-orange-400 group-hover:text-orange-400">
              <ArrowUp size={20} aria-hidden="true" />
            </span>
          </a>
        </div>

        <div className="grid items-start gap-9 py-9 md:grid-cols-2 lg:grid-cols-3 lg:gap-12 lg:py-12 xl:gap-16">
          <section className="lg:col-start-3 lg:row-start-1">
            <h2 className="flex items-baseline justify-between gap-2 font-display text-2xl font-semibold tracking-tight">
              <span {...props("contactos")}>{txt("contactos")}</span> <span className="u-label text-orange-300">+258</span>
            </h2>
            <ul className="mt-4 divide-y divide-white/15 border-t border-white/20">
              {contactos.telefones.slice(0,todos?undefined:limite).map((numero) => (
                <Telefone key={numero} numero={numero} />
              ))}
            </ul>
            {outros>0&&<button className="min-h-11 text-orange-300 font-medium" aria-expanded={todos} onClick={()=>expandir(!todos)}>{todos?'Mostrar menos':`Ver mais ${outros} contacto${outros===1?'':'s'}`}</button>}
          </section>
          <section className="lg:col-start-2 lg:row-start-1">
            <h2 className="font-display text-2xl font-semibold tracking-tight" {...props("lojas")}>{txt("lojas")}</h2>
            <ul className="mt-4 divide-y divide-white/15 border-t border-white/20">
              {contactos.moradas.map((morada) => (
                <Morada key={morada} morada={morada} />
              ))}
            </ul>
          </section>
          <img
            src={visual.imagens?.loja??loja}
            alt="Loja Zero Graus Uniformes"
            width={680}
            height={510}
            loading="lazy"
            className="aspect-4/3 w-full rounded-2xl object-cover md:col-span-2 md:aspect-[2.6] lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:aspect-4/3"
          />
        </div>

        {!escola && <CatalogoOffline pronto={pronto} />}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-white/20 py-5">
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 sm:gap-x-7">
            {[
              ["#topo", "Início"],
              ["#catalogo", "Catálogo"],
              ["#acessorios", "Acessórios"],
            ].filter(([href])=>href!=="#acessorios"||ids.includes("acessorios")).map(([href, texto]) => (
              <a key={href} href={href} className="flex min-h-11 items-center text-sm font-medium transition-colors hover:text-orange-300">
                {texto}
              </a>
            ))}
          </nav>
          <p className="text-sm text-blue-100/85"><span {...props("cotacao")}>{txt("cotacao")}</span> · {produtos.length} referências · <span {...props("moeda")}>{txt("moeda")}</span></p>
        </div>
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 pt-6 text-xs leading-relaxed text-blue-100/75">
          <p {...props("empresa")}>{txt("empresa")}</p>
          <p {...props("aviso")}>{txt("aviso")}</p>
        </div>
      </div>
    </footer>
  );
}
