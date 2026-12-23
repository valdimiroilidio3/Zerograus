import { useEffect, useState } from "react";
import { CircleCheck, Download, WifiOff } from "lucide-react";

import { caminho, useDados, useGuardado, prever } from "../data/publicacao";

type PedidoInstalacao = Event & { prompt(): Promise<unknown> };
const formato = new Intl.DateTimeFormat("pt-MZ", {
  timeZone: "Africa/Maputo",
  dateStyle: "medium",
  timeStyle: "short",
});

const apple =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function CatalogoOffline({ pronto }: { pronto: boolean }) {
  const { atualizado } = useDados();
  const data = formato.format(new Date(atualizado));
  const [online, setOnline] = useState(navigator.onLine);
  const dadosSalvos = useGuardado();
  const [recursos, setRecursos] = useState<"a-guardar" | "pronto" | "erro">(
    "a-guardar",
  );
  const guardado = dadosSalvos && recursos === "pronto";
  const [pedido, setPedido] = useState<PedidoInstalacao>();
  const [ajuda, setAjuda] = useState(false);
  const [instalado, setInstalado] = useState(
    () =>
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true,
  );

  useEffect(() => {
    if (prever) return;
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
    if (!pronto || prever || !import.meta.env.PROD) return;
    if (!("serviceWorker" in navigator)) {
      setRecursos("erro");
      return;
    }
    const sw = navigator.serviceWorker;
    let ativo = true;
    let canal: MessageChannel | undefined;
    const verificar = () => {
      if (!ativo || !sw.controller) return;
      canal?.port1.close();
      canal = new MessageChannel();
      canal.port1.onmessage = ({ data }) => {
        if (ativo) setRecursos(data ? "pronto" : "erro");
      };
      sw.controller.postMessage("verificar-catalogo", [canal.port2]);
    };
    const registar = () => {
      verificar();
      if (!navigator.onLine) return;
      sw.register("/sw.js")
        .then((reg) => {
          if (!ativo) return;
          const worker = reg.installing;
          worker?.addEventListener("statechange", () => {
            if (ativo && worker.state === "redundant" && !sw.controller)
              setRecursos("erro");
          });
          verificar();
        })
        .catch(() => {
          if (ativo && !sw.controller) setRecursos("erro");
        });
    };
    registar();
    sw.addEventListener("controllerchange", verificar);
    window.addEventListener("online", registar);
    return () => {
      ativo = false;
      canal?.port1.close();
      sw.removeEventListener("controllerchange", verificar);
      window.removeEventListener("online", registar);
    };
  }, [pronto]);

  useEffect(() => {
    if (!guardado || !caminho || prever) return;
    const link = document.createElement("link");
    link.rel = "manifest";
    link.href = `/manifest.webmanifest?escola=${caminho}`;
    document.head.append(link);
    return () => link.remove();
  }, [guardado]);

  if (prever || !import.meta.env.PROD) return null;
  const estado = !online
    ? "Sem ligação à internet"
    : guardado
      ? "Catálogo disponível offline"
      : recursos === "a-guardar"
        ? "A preparar o catálogo offline…"
        : "Cópia offline não confirmada";

  function instalar() {
    if (!pedido) return setAjuda(!ajuda);
    setPedido(undefined);
    pedido.prompt().catch(() => setAjuda(true));
  }

  return (
    <section
      aria-label="Catálogo no dispositivo"
      className="border-t border-white/20 py-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div aria-live="polite">
          <p className="flex items-center gap-2 font-semibold">
            {!online ? (
              <WifiOff size={18} aria-hidden />
            ) : (
              guardado && (
                <CircleCheck
                  size={18}
                  className="text-orange-300"
                  aria-hidden
                />
              )
            )}
            {estado}
          </p>
          <p className="mt-1 text-sm text-blue-100/85">
            Última atualização: <time dateTime={atualizado}>{data}</time>{" "}
            (Maputo)
          </p>
        </div>
        {!instalado && (!caminho || guardado) && (
          <button
            type="button"
            onClick={instalar}
            aria-expanded={pedido ? undefined : ajuda}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-5 text-sm font-semibold text-zg-deep transition-colors hover:bg-orange-100"
          >
            <Download size={17} aria-hidden /> Instalar aplicação
          </button>
        )}
      </div>
      {!instalado && ajuda && (
        <p
          role="status"
          className="mt-4 max-w-2xl text-sm leading-relaxed text-blue-100"
        >
          {apple
            ? "No Safari, toca em Partilhar → Adicionar ao ecrã principal. Ativa “Abrir como aplicação”, se aparecer, e toca em Adicionar."
            : "No Chrome ou Edge, abre o menu ⋮ ou … e escolhe “Instalar aplicação” ou “Adicionar ao ecrã principal”, se disponível."}{" "}
          Abre a aplicação com internet pela primeira vez e aguarda a indicação
          de que o catálogo está disponível offline.
        </p>
      )}
    </section>
  );
}
