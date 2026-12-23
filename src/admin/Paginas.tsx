import { useEffect, useState } from "react";
import { Copy, Plus, Globe, GraduationCap } from "lucide-react";
import { db } from "./db";
import { ler } from "../data/publicacao";
import { validar, type Edicao } from "../data/edicao";
import {
  copiarPagina,
  proporSlug,
  slugValido,
  type Pagina,
} from "../data/paginas";

export async function salvarPagina(
  caminho: string,
  edicao: Edicao,
  publicar: boolean,
): Promise<Pagina> {
  if (!db || !edicao.escola || !slugValido(caminho))
    throw Error("Endereço inválido.");
  const erro = validar(edicao);
  if (erro) throw Error(erro);
  const { data, error } = await db.rpc("zg_guardar_pagina", {
    caminho,
    escola: edicao.escola,
    base: edicao.versao,
    dados: edicao,
    publicar,
  });
  if (error || !data)
    throw Error(
      error?.code === "23505"
        ? "Este endereço já está em uso."
        : error?.message.includes("CONFLITO")
          ? "Outra pessoa atualizou esta página. Volta a abri-la."
          : "Não foi possível guardar esta página. Verifica a ligação e as permissões.",
    );
  return data;
}

export function Paginas({
  atual,
  selecionar,
  ocupado,
  bloquear,
}: {
  atual?: Pagina;
  selecionar: (e: Edicao, p?: Pagina) => void;
  ocupado: boolean;
  bloquear: (b: boolean) => void;
}) {
  const [lista, listar] = useState<Pagina[]>();
  const [nome, nomear] = useState("");
  const [slug, definir] = useState("");
  const [manual, editar] = useState(false);
  const [msg, aviso] = useState("");
  useEffect(() => {
    let ativo = true;
    async function carregar() {
      if (!db) return;
      const { data, error } = await db
        .from("zg_paginas")
        .select("nome,slug,versao,atualizado,publicada")
        .order("nome");
      if (!ativo) return;
      if (error) aviso("Não foi possível carregar as páginas.");
      else listar(data);
    }
    void carregar();
    return () => {
      ativo = false;
    };
  }, []);
  async function executar(fn: () => Promise<void>) {
    bloquear(true);
    aviso("");
    try {
      await fn();
    } catch (err) {
      aviso(
        err instanceof Error ? err.message : "Não foi possível abrir a página.",
      );
    } finally {
      bloquear(false);
    }
  }
  function abrir(p?: Pagina) {
    void executar(async () => {
      if (!db) return;
      if (!p) {
        const principal = await ler();
        if (!principal) throw Error("Catálogo indisponível.");
        selecionar(principal);
        return;
      }
      const { data, error } = await db
        .from("zg_paginas")
        .select("*")
        .eq("slug", p.slug)
        .single();
      if (error || !data) throw Error("Não foi possível abrir esta página.");
      const { edicao, ...meta } = data;
      const copia = {
        ...edicao,
        escola: meta.nome,
        versao: meta.versao,
        atualizado: meta.atualizado,
      };
      const erro = validar(copia);
      if (erro) throw Error(erro);
      selecionar(copia, meta);
    });
  }
  function criar() {
    void executar(async () => {
      if (!slugValido(slug) || !nome.trim())
        throw Error(
          "Indica um nome e um endereço válido com 3 a 60 letras minúsculas, números ou hífen.",
        );
      const principal = await ler();
      if (!principal) throw Error("Catálogo indisponível.");
      const copia = copiarPagina(principal, nome.trim());
      const pagina = await salvarPagina(slug, copia, false);
      selecionar(
        { ...copia, versao: pagina.versao, atualizado: pagina.atualizado },
        pagina,
      );
    });
  }
  return (
    <div className="paginas grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] items-start">
      <section className="cartao">
        <h2>As minhas páginas</h2>
        <div className="linha pagina-item">
          <div>
            <strong>
              <Globe size={19} />
              Catálogo principal
            </strong>
            <small>{location.host}/</small>
          </div>
          <button onClick={() => abrir()}>Editar</button>
        </div>
        {lista?.map((p) => (
          <div className="pagina-item linha" key={p.slug}>
            <div>
              <strong>
                <GraduationCap size={20} />
                {p.nome}
                {p.slug === atual?.slug ? " · Em edição" : ""}
              </strong>
              <small>
                /{p.slug} · {p.publicada ? "Publicada" : "Rascunho"}
              </small>
            </div>
            <div className="flex flex-wrap gap-2">
              {p.publicada && (
                <>
                  <button
                    aria-label={"Copiar link de " + p.nome}
                    onClick={async () => {
                      const link = location.origin + "/" + p.slug;
                      try {
                        await navigator.clipboard.writeText(link);
                        aviso("Link copiado: " + link);
                      } catch {
                        aviso(link);
                      }
                    }}
                  >
                    <Copy size={16} /> Copiar link
                  </button>
                  <a
                    className="self-center px-2"
                    href={"/" + p.slug}
                    target="_blank"
                    rel="noopener"
                  >
                    Abrir ↗
                  </a>
                </>
              )}
              <button onClick={() => abrir(p)}>Editar</button>
            </div>
          </div>
        ))}
        {lista?.length === 0 && <p>Cria a primeira página para uma escola.</p>}
        <p className="break-words" role="status">
          {msg}
        </p>
      </section>
      <form
        className="cartao"
        onSubmit={(ev) => {
          ev.preventDefault();
          criar();
        }}
      >
        <h2>Nova página</h2>
        <p>
          Cria uma cópia independente da última versão publicada do catálogo
          principal.
        </p>
        <label>
          Nome da escola
          <input
            required
            maxLength={90}
            value={nome}
            placeholder="Colégio Emanuel"
            onChange={(ev) => {
              nomear(ev.target.value);
              if (!manual) definir(proporSlug(ev.target.value));
            }}
          />
        </label>
        <label>
          Endereço
          <input
            required
            maxLength={60}
            value={slug}
            placeholder="colegioemanuel"
            onChange={(ev) => {
              editar(!!ev.target.value);
              definir(ev.target.value.toLowerCase().trim());
            }}
          />
        </label>
        <small className="break-all">
          {location.origin}/{slug}
        </small>
        <button
          className="principal"
          disabled={ocupado || !nome.trim() || !slug}
        >
          <Plus size={17} />
          Criar rascunho
        </button>
        <p className="text-sm">
          Depois de publicares, quem tiver o link poderá consultar e partilhar
          os preços.
        </p>
      </form>
    </div>
  );
}
