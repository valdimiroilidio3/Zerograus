import { useEffect, useState } from "react";
import { CircleCheck, Download, WifiOff } from "lucide-react";

import { useDados, prever } from "../data/publicacao";

type PedidoInstalacao = Event & { prompt(): Promise<unknown> };
const formato = new Intl.DateTimeFormat("pt-MZ", {
  timeZone: "Africa/Maputo", dateStyle: "medium", timeStyle: "short",
});

const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function CatalogoOffline({ pronto }: { pronto: boolean }) {
  const { atualizado } = useDados();
  const data = formato.format(new Date(atualizado));
  const [online, setOnline] = useState(navigator.onLine);
  const [guardado, setGuardado] = useState(false);
  const [pedido, setPedido] = useState<PedidoInstalacao>();
  const [ajuda, setAjuda] = useState(false);
  const [instalado, setInstalado] = useState(() =>
    matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true);

  useEffect(() => {
    if(prever) return;
    const rede = () => setOnline(navigator.onLine);
    const oferecer = (evento: Event) => {
      evento.preventDefault();
      setPedido(evento as PedidoInstalacao);
      setAjuda(false);
    };
    const concluir = () => setInstalado(true);
    window.addEventListener("online", rede);
    window.addEventListener("offline", rede);
    window.addEventListener("beforeinstallprompt", oferecer);
    window.addEventListener("appinstalled", concluir);

    return () => {
      window.removeEventListener("online", rede);
      window.removeEventListener("offline", rede);
      window.removeEventListener("beforeinstallprompt", oferecer);
      window.removeEventListener("appinstalled", concluir);
    };
  }, []);

  // Ouvir o pedido de instalação desde o início, mas só preparar a cópia
  // offline depois da entrada, para não competir pela rede com a Hero.
  useEffect(() => {
    if (!pronto || prever || !import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    let ativo = true;
    navigator.serviceWorker.register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then(() => caches.match("/"))
      .then(copia => { if (ativo) setGuardado(Boolean(copia)); })
      .catch(() => { if (ativo) setGuardado(false); });
    return () => { ativo = false; };
  }, [pronto]);

  function instalar() {
    if (!pedido) return setAjuda(!ajuda);
    setPedido(undefined);
    pedido.prompt().catch(() => setAjuda(true));
  }

  return (
    <section aria-label="Catálogo no dispositivo" className="border-t border-white/20 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div aria-live="polite">
          <p className="flex items-center gap-2 font-semibold">
            {!online ? <WifiOff size={18} aria-hidden /> : guardado && <CircleCheck size={18} className="text-orange-300" aria-hidden />}
            {!online ? "Sem ligação à internet" : guardado ? "Catálogo disponível offline" : "Catálogo Zero Graus"}
          </p>
          <p className="mt-1 text-sm text-blue-100/85">Última atualização: <time dateTime={atualizado}>{data}</time> (Maputo)</p>
        </div>
        {!instalado && (
          <button type="button" onClick={instalar} aria-expanded={pedido ? undefined : ajuda}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-5 text-sm font-semibold text-zg-deep transition-colors hover:bg-orange-100">
            <Download size={17} aria-hidden /> Instalar aplicação
          </button>
        )}
      </div>
      {!instalado && ajuda && (
        <p role="status" className="mt-4 max-w-2xl text-sm leading-relaxed text-blue-100">
          {apple ? "No Safari, toca em Partilhar → Adicionar ao ecrã principal. Ativa “Abrir como aplicação”, se aparecer, e toca em Adicionar."
            : "No Chrome ou Edge, abre o menu ⋮ ou … e escolhe “Instalar aplicação” ou “Adicionar ao ecrã principal”, se disponível."}
          {" "}Abre a aplicação com internet pela primeira vez e aguarda a indicação de que o catálogo está disponível offline.
        </p>
      )}
    </section>
  );
}
