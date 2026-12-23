import { useMemo, useEffect, useRef, useState } from "react";
import { Monitor, Smartphone, RotateCcw, Upload } from "lucide-react";
import {
  campos as padroes,
  conteudo,
  efeitos,
  fontes,
  type Visual,
  type Imagem,
  type Forma,
} from "../data/visual";
import { personalizado, type Edicao } from "../data/edicao";
import { categorias } from "../data/catalogo";
import desktop from "../assets/images/uniforme.webp";
import vertical from "../assets/images/portrait.webp";
import casual from "../assets/images/casual.webp";
import casualVertical from "../assets/images/portrait-casual.webp";
import loja from "../assets/images/loja.webp";

const formatos: Record<Imagem, [string, string, number, number]> = {
  desktop: ["Desktop · uniforme", desktop, 2146, 1064],
  vertical: ["Mobile · uniforme", vertical, 704, 1549],
  casual: ["Desktop · casual", casual, 2146, 1064],
  casualVertical: ["Retrato · casual", casualVertical, 704, 1549],
  loja: ["Fotografia da loja", loja, 960, 720],
};
async function converter(f: File, chave: Imagem) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
    f.size > 15000000
  )
    throw Error();
  const b = await createImageBitmap(f);
  try {
    const canvas = document.createElement("canvas");
    const [, , w, h] = formatos[chave];
    canvas.width = w;
    canvas.height = h;
    const s = Math.max(w / b.width, h / b.height);
    canvas
      .getContext("2d")!
      .drawImage(
        b,
        (w - b.width * s) / 2,
        (h - b.height * s) / 2,
        b.width * s,
        b.height * s,
      );
    for (const qualidade of [0.9, 0.81, 0.72, 0.6, 0.48]) {
      for (const mime of ["image/webp", "image/jpeg"]) {
        const url = canvas.toDataURL(mime, qualidade);
        if (url.startsWith(`data:${mime};`) && url.length < 580000) return url;
      }
    }
    throw Error();
  } finally {
    b.close();
  }
}
export function Estudio({
  e,
  mudar,
  bloquear,
  renomear,
  aviso,
}: {
  e: Edicao;
  mudar: (v: Visual) => void;
  renomear: (id: string, nome: string) => void;
  bloquear: (b: boolean) => void;
  aviso: (s: string) => void;
}) {
  const v = e.visual ?? {};
  const [aba, setAba] = useState("Textos");
  const [campo, selecionar] = useState("linha0");
  const [movel, toggle] = useState(false);
  const campos = useMemo(() => {
    const lista = [...padroes];
    for (const a of e.artigos.filter(personalizado))
      lista.push([
        a.categoria!,
        "art-" + a.id,
        a.nome || "Novo produto",
        a.nome ?? "",
      ]);
    return lista;
  }, [e.artigos]);
  const [grupo, , nome, padrao] =
    campos.find((c) => c[1] === campo) ?? padroes[0];
  const novo = campo.startsWith("art-novo-");
  useEffect(() => {
    if (!campos.some((c) => c[1] === campo)) selecionar("linha0");
  }, [campo, campos]);
  const alvo = aba === "Textos" ? grupo : aba === "Hero" ? "topo" : "contactos";
  const f = v.textos?.[campo] ?? {};
  function estilo(patch: Forma) {
    mudar({ ...v, textos: { ...v.textos, [campo]: { ...f, ...patch } } });
  }
  const frame = useRef<HTMLIFrameElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const [largura, medir] = useState(0);
  const [pronto, iniciar] = useState(0);
  const anterior = useRef("");
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => medir(entry.contentRect.width));
    ro.observe(area.current!);
    function receber(ev: MessageEvent) {
      if (
        ev.origin !== location.origin ||
        ev.source !== frame.current?.contentWindow
      )
        return;
      if (ev.data?.tipo === "pronto") {
        anterior.current = "";
        iniciar((n) => n + 1);
      }
      if (
        ev.data?.tipo === "selecionar" &&
        campos.some((c) => c[1] === ev.data.campo)
      ) {
        selecionar(ev.data.campo);
        setAba("Textos");
      }
    }
    window.addEventListener("message", receber);
    return () => {
      ro.disconnect();
      window.removeEventListener("message", receber);
    };
  }, [campos]);
  useEffect(() => {
    if (!pronto) return;
    const timer = setTimeout(() => {
      frame.current?.contentWindow?.postMessage(
        {
          tipo: "edicao",
          edicao: e,
          alvo: anterior.current !== alvo ? alvo : null,
        },
        location.origin,
      );
      anterior.current = alvo;
    }, 65);
    return () => clearTimeout(timer);
  }, [e, pronto, alvo, movel]);
  const w = movel ? 390 : 1366,
    h = movel ? 844 : 850;
  const escala = Math.min(largura / w, (window.innerHeight * 0.64) / h, 1);
  function imagem(chave: Imagem) {
    const [rotulo, src, w, h] = formatos[chave];
    const foto = v.imagens?.[chave];
    return (
      <div key={chave} className="grid gap-2">
        <strong>{rotulo}</strong>
        <img
          className="w-full max-h-44 rounded-lg object-contain bg-slate-100"
          src={foto ?? src}
          alt={rotulo}
        />
        <small>
          {w} × {h} px
        </small>
        <label className="ficheiro">
          <Upload size={16} />
          Carregar
          <input
            aria-label={rotulo}
            type="file"
            accept="image/jpeg,image/webp,image/png"
            onChange={async (ev) => {
              const file = ev.target.files?.[0];
              ev.target.value = "";
              if (!file) return;
              bloquear(true);
              try {
                const url = await converter(file, chave);
                mudar({ ...v, imagens: { ...v.imagens, [chave]: url } });
              } catch {
                aviso("Escolhe JPG, PNG ou WebP até 15 MB, com menos detalhe.");
              } finally {
                bloquear(false);
              }
            }}
          />
        </label>
        {foto && (
          <button
            onClick={() =>
              mudar({ ...v, imagens: { ...v.imagens, [chave]: undefined } })
            }
          >
            Repor original
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="estudio">
      <aside className="monitor">
        <div className="linha mb-3">
          <strong>Pré-visualização</strong>
          <div className="flex gap-1">
            {[false, true].map((m) => (
              <button
                key={String(m)}
                aria-label={m ? "Mobile" : "Desktop"}
                aria-pressed={movel === m}
                onClick={() => {
                  anterior.current = "";
                  toggle(m);
                }}
              >
                {m ? <Smartphone size={18} /> : <Monitor size={18} />}
              </button>
            ))}
          </div>
        </div>
        <div ref={area} className="visor" style={{ height: h * escala }}>
          <iframe
            ref={frame}
            title="Pré-visualização em tempo real"
            src="/?prever"
            onLoad={() => {
              anterior.current = "";
              iniciar((n) => n + 1);
            }}
            style={{ width: w, height: h, transform: `scale(${escala})` }}
          />
        </div>
        <p className="mt-3 text-xs">
          Clica num texto na página para o editar. Só as alterações publicadas
          ficam visíveis aos clientes.
        </p>
      </aside>
      <section className="cartao content-start">
        <div className="flex flex-wrap gap-1">
          {["Textos", "Hero", "Rodapé"].map((a) => (
            <button key={a} aria-pressed={a === aba} onClick={() => setAba(a)}>
              {a}
            </button>
          ))}
        </div>
        {aba === "Textos" ? (
          <>
            <label>
              Área
              <select
                value={grupo}
                onChange={(ev) =>
                  selecionar(campos.find((c) => c[0] === ev.target.value)![1])
                }
              >
                {[
                  { id: "topo", nome: "Hero" },
                  { id: "catalogo", nome: "Catálogo" },
                  ...categorias,
                  { id: "contactos", nome: "Rodapé" },
                ].map((g) => (
                  <option key={g.id} value={g.id}>
                    {conteudo(v, "nome-" + g.id) || g.nome}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Elemento
              <select
                value={campo}
                onChange={(ev) => selecionar(ev.target.value)}
              >
                {campos
                  .filter((c) => c[0] === grupo)
                  .map(([, id, n]) => (
                    <option key={id} value={id}>
                      {id.startsWith("art-") ? conteudo(v, id) || n : n}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              {campo.startsWith("art-") ? conteudo(v, campo) || nome : nome}
              <textarea
                rows={3}
                maxLength={novo ? 90 : 240}
                value={f.texto ?? padrao}
                onChange={(ev) =>
                  novo
                    ? renomear(campo.slice(4), ev.target.value)
                    : estilo({ texto: ev.target.value })
                }
              />
            </label>
            <label>
              Fonte
              <select
                value={f.fonte ?? ""}
                onChange={(ev) =>
                  estilo({ fonte: ev.target.value || undefined })
                }
              >
                <option value="">Original</option>
                {fontes.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["tamanho", "Desktop (px)", 10, 130],
                  ["movel", "Mobile (px)", 10, 72],
                  ["espaco", "Espaçamento (px)", -3, 8],
                  ["altura", "Entrelinha", 0.85, 2],
                ] as const
              ).map(([k, n, min, max]) => (
                <label key={k}>
                  {n}
                  <input
                    type="number"
                    step={0.1}
                    min={min}
                    max={max}
                    placeholder="Auto"
                    value={f[k] ?? ""}
                    onChange={(ev) =>
                      estilo({
                        [k]:
                          ev.target.value === "" ? undefined : +ev.target.value,
                      })
                    }
                  />
                </label>
              ))}
              <label>
                Peso
                <select
                  value={f.peso ?? ""}
                  onChange={(ev) =>
                    estilo({ peso: Number(ev.target.value) || undefined })
                  }
                >
                  <option value="">Original</option>
                  {[300, 400, 500, 600, 700, 800, 900].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Cor
                <input
                  type="color"
                  value={f.cor ?? "#11294a"}
                  onChange={(ev) => estilo({ cor: ev.target.value })}
                />
              </label>
            </div>
            <label>
              Alinhamento
              <select
                value={f.alinhamento ?? ""}
                onChange={(ev) =>
                  estilo({
                    alinhamento:
                      (ev.target.value as Forma["alinhamento"]) || undefined,
                  })
                }
              >
                <option value="">Original</option>
                <option value="left">Esquerda</option>
                <option value="center">Centro</option>
                <option value="right">Direita</option>
              </select>
            </label>
            <button
              onClick={() =>
                mudar({ ...v, textos: { ...v.textos, [campo]: {} } })
              }
            >
              <RotateCcw size={15} />
              Repor elemento
            </button>
          </>
        ) : aba === "Hero" ? (
          <>
            <h2>Imagem de abertura</h2>
            <p>
              Uma só foto personalizada desativa a comparação nesse formato.
              Para a manter, carrega as duas fotos com o mesmo enquadramento.
              Nos telemóveis táteis aparece apenas o uniforme.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {(
                ["desktop", "vertical", "casual", "casualVertical"] as const
              ).map(imagem)}
            </div>
            <h2>Efeitos</h2>
            <button
              onClick={() =>
                mudar({
                  ...v,
                  efeitos: {
                    troca: false,
                    lente: false,
                    movimento: false,
                    letras: false,
                  },
                })
              }
            >
              Usar imagem estática
            </button>
            {(Object.keys(efeitos) as (keyof typeof efeitos)[]).map((k) => (
              <label className="interruptor" key={k}>
                <input
                  type="checkbox"
                  checked={v.efeitos?.[k] !== false}
                  onChange={(ev) =>
                    mudar({
                      ...v,
                      efeitos: { ...v.efeitos, [k]: ev.target.checked },
                    })
                  }
                />
                {efeitos[k]}
              </label>
            ))}
            {(
              [
                ["zoom", "Zoom", 100, 150, 100],
                ["posicao", "Foco horizontal", 0, 100, 100],
                ["brilho", "Luminosidade", 50, 130, 100],
                ["sombra", "Escurecer", 0, 70, 0],
              ] as const
            ).map(([k, n, min, max, inicial]) => (
              <label key={k}>
                {n} · {v[k] ?? inicial}%
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={v[k] ?? inicial}
                  onChange={(ev) =>
                    mudar({ ...v, [k]: Number(ev.target.value) })
                  }
                />
              </label>
            ))}
            <button
              onClick={() =>
                mudar({
                  ...v,
                  efeitos: {},
                  zoom: undefined,
                  posicao: undefined,
                  brilho: undefined,
                  sombra: undefined,
                })
              }
            >
              Repor efeitos e enquadramento
            </button>
          </>
        ) : (
          <>
            <h2>Rodapé</h2>
            {imagem("loja")}
            <label>
              Contactos visíveis inicialmente
              <select
                value={v.limite ?? 0}
                onChange={(ev) =>
                  mudar({ ...v, limite: Number(ev.target.value) })
                }
              >
                <option value={0}>Todos</option>
                {e.contactos.telefones.map((_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <p>
              Os restantes ficam em “Ver mais”. Define a ordem em Contactos.
            </p>
            <label>
              Cor de fundo
              <input
                type="color"
                value={v.fundo ?? "#0e2e5c"}
                onChange={(ev) => mudar({ ...v, fundo: ev.target.value })}
              />
            </label>
            <button onClick={() => mudar({ ...v, fundo: undefined })}>
              Repor degradê
            </button>
          </>
        )}
      </section>
    </div>
  );
}
