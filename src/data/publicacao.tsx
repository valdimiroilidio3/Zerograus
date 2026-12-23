import { conteudo } from "./visual";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PostgrestClient } from "@supabase/postgrest-js";
import { slugValido, visiveis } from "./paginas";
import { original, validar, type Edicao } from "./edicao";
import { categorias } from "./catalogo";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const prever = window.parent !== window && location.search === "?prever";
export const privado = /^\/admin\/?$/.test(location.pathname);
// Só leitura anónima. O cliente de autenticação fica no módulo do painel.
const db =
  url && key
    ? new PostgrestClient(`${url.replace(/\/$/, "")}/rest/v1`, {
        headers: { apikey: key },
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
const Guardado = createContext(false);
export const useGuardado = () => useContext(Guardado);

// Só a resposta pública validada é persistida. Rascunhos, sessões e dados
// do painel nunca passam por este caminho. A rede não bloqueia a leitura.
function usePublicada(slug: string | null) {
  const [resultado, mostrar] = useState<Edicao | null | undefined>(
    slug !== null || prever ? undefined : original,
  );
  const [guardado, guardar] = useState(!db && slug === null);
  useEffect(() => {
    if (prever) return;
    if (!db || (slug !== null && !slugValido(slug))) {
      if (slug !== null) mostrar(null);
      return;
    }
    const cliente = db;
    const chave = slug ? `/escolas/${slug}.json` : cacheKey;
    let atual: Edicao | null = null;
    let pedido = 0;
    let persistida = false;
    function apresentar(e: Edicao | null, salvo: boolean) {
      atual = e;
      persistida = salvo;
      if (slug)
        document.title = e
          ? `${e.escola} · Zero Graus`
          : "Catálogo indisponível";
      mostrar(e ?? (slug ? null : original));
      guardar(salvo);
    }
    async function carregar(id: number) {
      if (!atual) {
        try {
          const copia = await caches.match(chave, { cacheName });
          const e = await copia?.json();
          if (
            id === pedido &&
            e &&
            Boolean(e.escola) === Boolean(slug) &&
            !validar(e, !!slug)
          ) {
            apresentar(e, true);
          }
        } catch {
          /* A rede funciona mesmo sem Cache Storage. */
        }
      }
      if (id !== pedido) return;
      if (!navigator.onLine) {
        if (!atual && slug) apresentar(null, false);
        return;
      }
      let nova: Edicao | null;
      if (slug) {
        const { data, error } = await cliente.rpc("zg_ler_pagina", {
          caminho: slug,
        });
        if (id !== pedido) return;
        if (error) throw Error();
        if (data === null) {
          // O servidor confirmou que o link deixou de estar publicado.
          apresentar(null, false);
          await (await caches.open(cacheName)).delete(chave);
          return;
        }
        if (!data?.escola || validar(data, true)) throw Error();
        nova = data;
      } else {
        nova = await ler(persistida && atual ? atual.versao : -1);
      }
      if (!nova || id !== pedido) return;
      if (
        atual &&
        (nova.versao < atual.versao ||
          (persistida && nova.versao === atual.versao))
      )
        return;
      apresentar(nova, false);
      const cache = await caches.open(cacheName);
      if (id !== pedido) return;
      await cache.put(
        chave,
        new Response(JSON.stringify(nova), {
          headers: {
            "Content-Type": "application/json",
            "X-Escola": encodeURIComponent(nova.escola ?? ""),
          },
        }),
      );
      if (id === pedido) {
        persistida = true;
        guardar(true);
      }
    }
    const consultar = () => {
      const id = ++pedido;
      void carregar(id).catch(() => {
        if (id === pedido && !atual && slug) apresentar(null, false);
      });
    };
    consultar();
    window.addEventListener("online", consultar);
    return () => {
      pedido++;
      window.removeEventListener("online", consultar);
    };
  }, [slug]);
  return { resultado, guardado, mostrar };
}

export function Publicacao({ children }: { children: ReactNode }) {
  const { resultado, guardado, mostrar: setEdicao } = usePublicada(caminho);
  const valor = useMemo(
    () => (resultado ? preparar(resultado) : null),
    [resultado],
  );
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
  }, [setEdicao]);
  if (prever && !valor) return null;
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
  return (
    <Guardado.Provider value={guardado}>
      <Dados.Provider value={valor}>{children}</Dados.Provider>
    </Guardado.Provider>
  );
}
