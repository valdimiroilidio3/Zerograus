import { conteudo } from "./visual";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@supabase/supabase-js";
import { slugValido, visiveis } from "./paginas";
import { original, validar, type Edicao } from "./edicao";
import { categorias } from "./catalogo";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const prever = window.parent !== window && location.search === "?prever";
export const privado = /^\/admin\/?$/.test(location.pathname);
// O catálogo público nunca lê a sessão da equipa. Nenhuma chave de serviço no browser.
export const db =
  url && key
    ? createClient(url, key, {
        auth: {
          persistSession: false,
          autoRefreshToken: privado,
          detectSessionInUrl: false,
        },
      })
    : null;
export const caminho =
  privado || ["/", "/index.html"].includes(location.pathname)
    ? null
    : location.pathname.slice(1).replace(/\/$/, "");
const cacheKey = "/catalogo-publicado.json";
const cacheName = "catalogo-" + url;

export async function ler(versao = -1) {
  if (!db) throw Error("Base de dados não configurada.");
  const { data, error } = await db
    .from("zg_catalogo")
    .select("versao,atualizado,artigos,seccoes,contactos,visual")
    .gt("versao", versao)
    .maybeSingle();
  if (error) throw Error("Não foi possível consultar o catálogo.");
  if (!data) return null;
  const edicao: Edicao = {
    ...data,
    artigos: data.artigos ?? original.artigos,
    seccoes: data.seccoes ?? original.seccoes,
    contactos: data.contactos ?? original.contactos,
  };
  const erro = validar(edicao);
  if (erro) throw Error(erro);
  return edicao;
}

function preparar(e: Edicao) {
  const visual = e.visual ?? {};
  const { artigos, seccoes } = visiveis(e);
  const secoes = seccoes.map((c, i) => ({
    ...categorias.find((x) => x.id === c.id)!,
    nome: conteudo(visual, "nome-" + c.id),
    resumo: conteudo(visual, "resumo-" + c.id),
    tom: c.tom,
    acento: c.acento,
    legenda: c.legenda,
    foto: c.foto,
    num: String(i + 1).padStart(2, "0"),
  }));

  return {
    escola: e.escola,
    visual,
    categorias: secoes,
    ids: secoes.map((c) => c.id),
    produtos: artigos,
    contactos: e.contactos,
    atualizado: e.atualizado ?? __CATALOGO_PUBLICADO__,
    faixasDisponiveis: [
      ...new Set(
        artigos.flatMap((p) =>
          p.faixas.flatMap((f) => (f.label ? [f.label] : [])),
        ),
      ),
    ],
  };
}
const Dados = createContext(preparar(original));
export const useDados = () => useContext(Dados);
function Escola({ slug, children }: { slug: string; children: ReactNode }) {
  const [resultado, mostrar] = useState<Edicao | null>();
  useEffect(() => {
    let ativo = true;
    async function obter() {
      if (!db || !slugValido(slug)) throw Error();
      const { data, error } = await db.rpc("zg_ler_pagina", { caminho: slug });
      if (error || !data?.escola || validar(data, true)) throw Error();
      if (ativo) {
        document.title = data.escola + " · Zero Graus";
        mostrar(data);
      }
    }
    const consultar = () =>
      void obter().catch(() => {
        if (ativo) mostrar(null);
      });
    consultar();
    window.addEventListener("online", consultar);
    return () => {
      ativo = false;
      window.removeEventListener("online", consultar);
    };
  }, [slug]);
  const valor = useMemo(
    () => (resultado ? preparar(resultado) : null),
    [resultado],
  );
  if (!valor)
    return (
      <main
        className="grid min-h-svh place-content-center bg-paper p-6 text-center text-zg-deep"
        role="status"
      >
        <h1 className="font-display text-2xl font-semibold">
          {resultado === null ? "Catálogo indisponível" : "A abrir catálogo…"}
        </h1>
        {resultado === null && (
          <>
            <p className="mt-3">Verifica o link e a ligação à internet.</p>
            <button
              className="mt-5 min-h-11 rounded-full bg-zg-deep px-5 text-white"
              onClick={() => location.reload()}
            >
              Tentar novamente
            </button>
          </>
        )}
      </main>
    );
  return <Dados.Provider value={valor}>{children}</Dados.Provider>;
}
export function Publicacao({ children }: { children: ReactNode }) {
  return caminho !== null ? (
    <Escola slug={caminho}>{children}</Escola>
  ) : (
    <Geral>{children}</Geral>
  );
}
function Geral({ children }: { children: ReactNode }) {
  const [edicao, setEdicao] = useState<Edicao | null>(prever ? null : original);
  useEffect(() => {
    if (prever) {
      document.documentElement.classList.add("prever");
      const receber = (ev: MessageEvent) => {
        if (
          ev.source !== parent ||
          ev.origin !== location.origin ||
          ev.data?.tipo !== "edicao"
        )
          return;
        setEdicao(ev.data.edicao);
        if (ev.data.alvo)
          requestAnimationFrame(() => {
            const el = document.getElementById(ev.data.alvo);
            if (el)
              window.scrollTo({
                top:
                  window.scrollY +
                  el.getBoundingClientRect().top -
                  (el.id === "topo" ? 0 : el.id === "contactos" ? 64 : 128),
                behavior: "instant",
              });
          });
      };
      const selecionar = (ev: MouseEvent) => {
        const el = (ev.target as Element).closest<HTMLElement>("[data-texto]");
        if (el) {
          ev.preventDefault();
          ev.stopPropagation();
          parent.postMessage(
            { tipo: "selecionar", campo: el.dataset.texto },
            location.origin,
          );
        } else if ((ev.target as Element).closest("a")) ev.preventDefault();
      };
      window.addEventListener("message", receber);
      document.addEventListener("click", selecionar, true);
      parent.postMessage({ tipo: "pronto" }, location.origin);
      return () => {
        window.removeEventListener("message", receber);
        document.removeEventListener("click", selecionar, true);
      };
    }
    if (!db) return;
    let ativo = true;
    let versao = 0;
    async function carregar() {
      try {
        const copia = await caches.match(cacheKey, { cacheName });
        if (copia) {
          const e = await copia.json();
          if (e.versao > versao && !validar(e) && ativo) {
            versao = e.versao;
            setEdicao(e);
          }
        }
      } catch {
        /* O armazenamento pode estar bloqueado. */
      }
      if (!ativo) return;
      const nova = await ler(versao);
      if (nova && ativo && nova.versao > versao) {
        versao = nova.versao;
        setEdicao(nova);
        const cache = await caches.open(cacheName);
        await cache.put(cacheKey, Response.json(nova));
      }
    }
    const atualizar = () => {
      void carregar().catch(() => {
        /* Manter a última edição válida sem rede. */
      });
    };
    atualizar();
    window.addEventListener("online", atualizar);
    return () => {
      ativo = false;
      window.removeEventListener("online", atualizar);
    };
  }, []);
  const valor = useMemo(() => edicao && preparar(edicao), [edicao]);
  if (!valor) return null;
  return <Dados.Provider value={valor}>{children}</Dados.Provider>;
}
