import { Paginas, salvarPagina } from "./Paginas";
import type { Pagina } from "../data/paginas";
import { Files } from "lucide-react";
import { Estudio } from "./Estudio";
import { Palette, Package, Layers, Phone, Undo2, Redo2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowUp,
  ArrowDown,
  LockKeyhole,
  LogOut,
  Upload,
  Trash2,
  Plus,
} from "lucide-react";
import { Logo } from "../components/Logo";
import { originalProduto } from "../components/ImagemProduto";
import { img } from "../data/imagens";
import { categorias, type Faixa } from "../data/catalogo";
import { conteudo } from "../data/visual";
import { db } from "./db";
import { ler } from "../data/publicacao";
import {
  novoArtigo,
  personalizado,
  produtoDe,
  sapatoOriginal,
  validar,
  type Edicao,
} from "../data/edicao";
import "./admin.css";

type Acesso = { admin: boolean; edicao: Edicao };
export function Admin() {
  const [acesso, setAcesso] = useState<Acesso>();
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    document.title = "Gestão · Zero Graus";
    const listener = db?.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") setAcesso(undefined);
    });
    return () => listener?.data.subscription.unsubscribe();
  }, []);
  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!db) return;
    const form = new FormData(event.currentTarget);
    setOcupado(true);
    setErro("");
    try {
      const { error } = await db.auth.signInWithPassword({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });
      if (error) throw Error();
      const { data } = await db.from("zg_equipa").select("perfil").single();
      if (!["admin", "editor"].includes(data?.perfil)) throw Error();
      const edicao = await ler();
      if (!edicao) throw Error();
      setAcesso({ admin: data!.perfil === "admin", edicao });
    } catch {
      setErro(
        "Não foi possível entrar. Confirma as credenciais, a ligação e a permissão da conta.",
      );
      await db.auth.signOut({ scope: "local" });
    } finally {
      setOcupado(false);
    }
  }
  return (
    <main className="gestao">
      {acesso ? (
        <Editor
          {...acesso}
          sair={() => {
            setAcesso(undefined);
            void db?.auth.signOut({ scope: "local" });
          }}
        />
      ) : (
        <div className="login">
          <form onSubmit={entrar} className="cartao">
            <Logo />
            <p className="u-label flex gap-2 items-center">
              <LockKeyhole size={15} /> Área privada
            </p>
            <h1>Gestão do catálogo</h1>
            <label>
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="username"
                disabled={!db}
              />
            </label>
            <label>
              Palavra-passe
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                disabled={!db}
              />
            </label>
            {(!db || erro) && (
              <p role="alert">
                {!db
                  ? "A ligação à base de dados ainda não está configurada."
                  : erro}
              </p>
            )}
            <button className="principal" disabled={ocupado || !db}>
              {ocupado ? "A verificar…" : "Entrar"}
            </button>
            <a href="/">Voltar ao catálogo</a>
          </form>
        </div>
      )}
    </main>
  );
}

async function converter(file: File, capa: boolean) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 10000000
  )
    throw Error();
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = capa ? 1128 : 520;
    canvas.height = capa ? 752 : 520;
    const ctx = canvas.getContext("2d")!;
    const scale = Math.max(
      canvas.width / bitmap.width,
      canvas.height / bitmap.height,
    );
    const w = bitmap.width * scale,
      h = bitmap.height * scale;
    ctx.drawImage(
      bitmap,
      (canvas.width - w) / 2,
      (canvas.height - h) / 2,
      w,
      h,
    );
    for (const q of [0.9, 0.8, 0.7, 0.6]) {
      const url = canvas.toDataURL("image/webp", q);
      if (
        url.startsWith("data:image/webp;") &&
        url.length < (capa ? 380000 : 165000)
      )
        return url;
    }
    throw Error();
  } finally {
    bitmap.close();
  }
}

function Ordem({
  nome,
  mover,
  antes,
  depois,
}: {
  nome: string;
  mover: (d: number) => void;
  antes: boolean;
  depois: boolean;
}) {
  return (
    <div className="flex gap-1">
      {[-1, 1].map((d) => (
        <button
          key={d}
          aria-label={`${d < 0 ? "Subir" : "Descer"} ${nome}`}
          disabled={d < 0 ? !antes : !depois}
          onClick={() => mover(d)}
        >
          {d < 0 ? <ArrowUp size={17} /> : <ArrowDown size={17} />}
        </button>
      ))}
    </div>
  );
}
function trocar<T>(lista: T[], a: number, b: number) {
  const nova = [...lista];
  [nova[a], nova[b]] = [nova[b], nova[a]];
  return nova;
}
function Editor({ edicao, admin, sair }: Acesso & { sair: () => void }) {
  const [pagina, definirPagina] = useState<Pagina>();
  const [base, setBase] = useState(edicao);
  const [e, set] = useState(base);
  const [aba, abrir] = useState(admin ? "Estúdio" : "Produtos");
  const [id, escolher] = useState(e.seccoes[0].id);
  const [mensagem, aviso] = useState("");
  const [ocupado, bloquear] = useState(false);
  const [historico, guardar] = useState<Edicao[]>([]);
  const [futuro, refazer] = useState<Edicao[]>([]);
  const alterado = e !== base;
  useEffect(() => {
    if (!alterado) return;
    const proteger = (ev: BeforeUnloadEvent) => ev.preventDefault();
    window.addEventListener("beforeunload", proteger);
    return () => window.removeEventListener("beforeunload", proteger);
  }, [alterado]);
  const lista = e.artigos.filter((a) => produtoDe(a).categoria === id);
  function mudar(patch: Partial<Edicao>) {
    aviso("");
    guardar([...historico.slice(-19), e]);
    refazer([]);
    set({ ...e, ...patch });
  }
  function adicionar() {
    const novo = novoArtigo(id);
    mudar({ artigos: [novo, ...e.artigos] });
    requestAnimationFrame(() => document.getElementById(novo.id)?.focus());
  }
  function cancelar(item: string) {
    if (!confirm("Descartar apenas este novo produto?")) return;
    const textos = { ...e.visual?.textos };
    delete textos["art-" + item];
    mudar({
      artigos: e.artigos.filter((a) => a.id !== item),
      visual: { ...e.visual, textos },
    });
  }
  function faixas(item: string, grupos: Faixa[]) {
    mudar({
      artigos: e.artigos.map((a) =>
        a.id === item || (sapatoOriginal(item) && sapatoOriginal(a.id))
          ? { ...a, faixas: grupos }
          : a,
      ),
    });
  }
  function selecionarPagina(copia: Edicao, meta?: Pagina) {
    definirPagina(meta);
    setBase(copia);
    set(copia);
    guardar([]);
    refazer([]);
    aviso("");
    escolher(copia.seccoes[0].id);
    abrir("Produtos");
    window.scrollTo(0, 0);
  }
  function navegar(nome: string) {
    if (nome === "Páginas" && alterado) {
      if (
        !confirm(
          "Descartar as alterações não guardadas antes de gerir páginas?",
        )
      )
        return;
      set(base);
      guardar([]);
      refazer([]);
    }
    aviso("");
    abrir(nome);
  }
  async function publicar(ativar = true) {
    if (!db) return;
    const problema = validar(e);
    if (problema) return aviso(problema);
    if (pagina) {
      if (
        ativar &&
        !confirm(
          `Publicar apenas em /${pagina.slug}? Confirma os preços dos produtos visíveis.`,
        )
      )
        return;
      if (
        !ativar &&
        pagina.publicada &&
        !confirm(
          "Retirar esta página do ar e guardar as alterações em rascunho?",
        )
      )
        return;
      bloquear(true);
      aviso("A guardar…");
      try {
        const meta = await salvarPagina(pagina.slug, e, ativar);
        const salva = {
          ...e,
          versao: meta.versao,
          atualizado: meta.atualizado,
        };
        definirPagina(meta);
        setBase(salva);
        set(salva);
        guardar([]);
        refazer([]);
        aviso(
          ativar
            ? "Página publicada: " + location.origin + "/" + meta.slug
            : "Rascunho guardado. O link não está ativo.",
        );
      } catch (err) {
        aviso(err instanceof Error ? err.message : "Não foi possível guardar.");
      } finally {
        bloquear(false);
      }
      return;
    }
    if (!confirm("Publicar estas alterações no catálogo principal?")) return;
    bloquear(true);
    aviso("A publicar…");
    try {
      const { data, error } = await db
        .rpc(admin ? "zg_publicar_visual" : "zg_publicar", {
          ...(admin ? { design: e.visual ?? {} } : {}),
          base: e.versao,
          produtos: e.artigos,
          categorias: admin ? e.seccoes : null,
          lojas: admin ? e.contactos : null,
        })
        .single<{ versao: number; atualizado: string }>();
      if (error || !data) {
        aviso(
          error?.message.includes("CONFLITO")
            ? "Outra pessoa publicou entretanto. Volta a entrar antes de editar."
            : "Não foi possível publicar. Confirma a ligação e as permissões.",
        );
        return;
      }
      const nova = { ...e, ...data };
      guardar([]);
      refazer([]);
      setBase(nova);
      set(nova);
      aviso("Catálogo publicado.");
    } catch {
      aviso("Erro de ligação. Confirma a versão antes de repetir.");
    } finally {
      bloquear(false);
    }
  }
  function foto(
    src: string | undefined,
    substituta: string | undefined,
    definir: (url?: string) => void,
    capa = false,
  ) {
    return (
      <div className="foto">
        {substituta || src ? (
          <img
            className={capa ? "capa" : ""}
            alt={capa ? "Capa da secção" : "Fotografia do produto"}
            src={substituta ?? src}
          />
        ) : (
          <div className="sem-foto">
            <Package size={34} aria-hidden />
            Sem foto
          </div>
        )}
        <label className="ficheiro">
          <Upload size={16} />
          {src || substituta ? "Trocar foto" : "Adicionar foto"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={async (ev) => {
              const f = ev.target.files?.[0];
              ev.target.value = "";
              if (!f) return;
              bloquear(true);
              try {
                definir(await converter(f, capa));
              } catch {
                aviso(
                  "Usa uma imagem JPG, PNG ou WebP até 10 MB, com menor resolução.",
                );
              } finally {
                bloquear(false);
              }
            }}
          />
        </label>
        {substituta && (
          <button onClick={() => definir()}>
            {src ? "Repor original" : "Remover foto"}
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-[1450px] px-4 sm:px-8 pb-20">
      <header className="linha py-5">
        <Logo />
        <div className="linha">
          <span>{admin ? "Administrador" : "Editor"}</span>
          <button
            disabled={ocupado}
            onClick={() => {
              if (!alterado || confirm("Sair sem guardar?")) sair();
            }}
          >
            <LogOut size={16} /> Sair
          </button>
        </div>
      </header>
      <div className="linha mt-4">
        <h1>{pagina?.nome ?? "Estúdio Zero Graus"}</h1>
        {(!pagina || pagina.publicada) && (
          <a
            href={pagina ? "/" + pagina.slug : "/"}
            target="_blank"
            rel="noopener"
          >
            Ver catálogo ↗
          </a>
        )}
      </div>
      {pagina && (
        <div className="contexto-escola">
          <b>
            {pagina.publicada ? "Publicada" : "Rascunho"} · /{pagina.slug}
          </b>
          <span>
            As alterações nesta página não afetam o catálogo principal.
          </span>
        </div>
      )}
      <nav className="linha justify-start! my-5">
        {(admin
          ? ["Páginas", "Estúdio", "Produtos", "Secções", "Contactos"]
          : ["Produtos"]
        ).map((nome) => (
          <button
            key={nome}
            disabled={ocupado}
            aria-pressed={aba === nome}
            onClick={() => navegar(nome)}
          >
            {nome === "Páginas" ? (
              <Files size={17} />
            ) : nome === "Estúdio" ? (
              <Palette size={17} />
            ) : nome === "Produtos" ? (
              <Package size={17} />
            ) : nome === "Secções" ? (
              <Layers size={17} />
            ) : (
              <Phone size={17} />
            )}
            {nome}
          </button>
        ))}
      </nav>
      {aba !== "Páginas" && (
        <div className="barra">
          <div className="linha">
            <div className="flex gap-1 items-center">
              <button
                disabled={ocupado || !historico.length}
                aria-label="Desfazer"
                onClick={() => {
                  refazer([e, ...futuro]);
                  set(historico.at(-1)!);
                  guardar(historico.slice(0, -1));
                  aviso("");
                }}
              >
                <Undo2 size={16} />
              </button>
              <button
                disabled={ocupado || !futuro.length}
                aria-label="Refazer"
                onClick={() => {
                  guardar([...historico, e]);
                  set(futuro[0]);
                  refazer(futuro.slice(1));
                  aviso("");
                }}
              >
                <Redo2 size={16} />
              </button>
              <strong className="ml-2">
                {alterado ? "Alterações por publicar" : `Versão ${base.versao}`}
              </strong>
            </div>
            <div className="linha">
              <button
                disabled={!alterado || ocupado}
                onClick={() => {
                  if (confirm("Descartar todas as alterações?")) {
                    set(base);
                    guardar([]);
                    refazer([]);
                    aviso("");
                  }
                }}
              >
                Descartar
              </button>
              <button
                className="principal"
                disabled={
                  (!alterado && (!pagina || pagina.publicada)) || ocupado
                }
                onClick={() => publicar()}
              >
                {pagina ? "Publicar página" : "Publicar"}
              </button>
              {pagina && (
                <button
                  disabled={ocupado || (!alterado && !pagina.publicada)}
                  onClick={() => publicar(false)}
                >
                  {pagina.publicada ? "Despublicar" : "Guardar rascunho"}
                </button>
              )}
            </div>
          </div>
          <p role="status" className="break-all">
            {mensagem}
          </p>
        </div>
      )}
      <fieldset disabled={ocupado} className="grid min-w-0 gap-5 mt-6">
        {aba === "Páginas" && admin ? (
          <Paginas
            atual={pagina}
            selecionar={selecionarPagina}
            ocupado={ocupado}
            bloquear={bloquear}
          />
        ) : aba === "Estúdio" && admin ? (
          <Estudio
            e={e}
            mudar={(visual) => mudar({ visual })}
            renomear={(item, nome) =>
              mudar({
                artigos: e.artigos.map((a) =>
                  a.id === item ? { ...a, nome } : a,
                ),
              })
            }
            bloquear={bloquear}
            aviso={aviso}
          />
        ) : aba === "Produtos" ? (
          <>
            <div className="linha ferramentas-produtos">
              <label className="flex-1 min-w-0">
                Secção
                <select value={id} onChange={(ev) => escolher(ev.target.value)}>
                  {e.seccoes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {conteudo(e.visual ?? {}, "nome-" + c.id)}
                    </option>
                  ))}
                </select>
              </label>
              <button className="principal" onClick={adicionar}>
                <Plus size={18} />
                Adicionar produto
              </button>
            </div>
            {pagina && (
              <div className="linha">
                <strong>
                  {lista.filter((a) => !a.oculto).length} de {lista.length}{" "}
                  visíveis nesta secção
                </strong>
                <button
                  onClick={() =>
                    mudar({
                      artigos: e.artigos.map((a) =>
                        lista.includes(a)
                          ? { ...a, oculto: lista.some((x) => !x.oculto) }
                          : a,
                      ),
                    })
                  }
                >
                  {lista.some((x) => !x.oculto)
                    ? "Ocultar secção"
                    : "Mostrar secção"}
                </button>
              </div>
            )}
            {id === "sapatos" && (
              <p>
                Os dois modelos originais partilham preços e numeração. Novos
                modelos têm faixas próprias. Cada par indica o número original e
                o europeu.
              </p>
            )}
            {lista.map((a, i) => {
              const p = produtoDe(a, e.visual);
              const extra = personalizado(a);
              const novo = extra && !base.artigos.some((x) => x.id === a.id);
              const pos = e.artigos.indexOf(a);
              const ajustar = (patch: Partial<typeof a>) =>
                mudar({
                  artigos: e.artigos.map((x) =>
                    x === a ? { ...a, ...patch } : x,
                  ),
                });
              return (
                <section key={a.id} className="cartao" data-novo={novo}>
                  <div className="linha">
                    <div className="min-w-0 break-words">
                      {novo && (
                        <span className="u-label text-zg-ink">
                          Novo · Por publicar
                        </span>
                      )}
                      <h2>{p.nome}</h2>
                    </div>
                    <Ordem
                      nome={p.nome}
                      antes={i > 0}
                      depois={i < lista.length - 1}
                      mover={(d) =>
                        mudar({
                          artigos: trocar(
                            e.artigos,
                            pos,
                            e.artigos.indexOf(lista[i + d]),
                          ),
                        })
                      }
                    />
                  </div>
                  {pagina && (
                    <button
                      className="visibilidade"
                      aria-pressed={!a.oculto}
                      onClick={() => ajustar({ oculto: !a.oculto })}
                    >
                      {a.oculto
                        ? "Oculto · Mostrar produto"
                        : "Visível · Ocultar produto"}
                    </button>
                  )}
                  {extra && (
                    <div className="linha ferramentas-produtos">
                      <label className="flex-1 min-w-0">
                        Nome do produto
                        <input
                          id={a.id}
                          required
                          maxLength={90}
                          placeholder="Ex.: Camisa de linho"
                          value={a.nome ?? ""}
                          onChange={(ev) => ajustar({ nome: ev.target.value })}
                        />
                      </label>
                      {novo && (
                        <button onClick={() => cancelar(a.id)}>
                          Cancelar novo produto
                        </button>
                      )}
                    </div>
                  )}
                  <div className="grid gap-6 sm:grid-cols-[170px_1fr]">
                    <div>
                      {foto(originalProduto(a.id), a.foto, (url) =>
                        ajustar({ foto: url, alt: url ? a.alt : undefined }),
                      )}
                      {a.foto && (
                        <label>
                          Descrição da foto
                          <input
                            value={a.alt ?? ""}
                            placeholder={p.nome}
                            onChange={(ev) =>
                              ajustar({ alt: ev.target.value || undefined })
                            }
                          />
                        </label>
                      )}
                    </div>
                    <div className="grid content-start gap-4">
                      {a.faixas.map((g, j) => {
                        function mudarGrupo(patch: Partial<Faixa>) {
                          faixas(
                            a.id,
                            a.faixas.map((v, l) =>
                              j === l ? { ...v, ...patch } : v,
                            ),
                          );
                        }
                        function pares(novos: number[][]) {
                          mudarGrupo({
                            pares: novos.map(([n, eu]) => [n, eu]),
                            label: novos.map((par) => par[0]).join(", "),
                          });
                        }
                        return (
                          <div key={j} className="grid gap-2">
                            <div className="flex items-end gap-2">
                              {id !== "acessorios" && !g.pares && (
                                <label className="min-w-0 flex-1">
                                  {g.europeus !== undefined ? "Original" : "Tamanhos"}
                                  <input
                                    value={g.label ?? ""}
                                    placeholder="Sem tamanho"
                                    onChange={(ev) =>
                                      mudarGrupo({
                                        label: ev.target.value || null,
                                      })
                                    }
                                  />
                                </label>
                              )}
                              <label className="w-28">
                                Preço (MT)
                                <input
                                  type="number"
                                  min="1"
                                  value={g.price || ""}
                                  onChange={(ev) =>
                                    mudarGrupo({
                                      price: Number(ev.target.value),
                                    })
                                  }
                                />
                              </label>
                              {a.faixas.length > 1 && (
                                <button
                                  aria-label="Eliminar grupo"
                                  onClick={() =>
                                    faixas(
                                      a.id,
                                      a.faixas.filter((x) => x !== g),
                                    )
                                  }
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                            {g.europeus !== undefined && (
                              <label>
                                Europeia · lista sem correspondência individual
                                <input
                                  value={g.europeus}
                                  onChange={(ev) => mudarGrupo({ europeus: ev.target.value })}
                                />
                              </label>
                            )}
                            {g.pares && (
                              <div className="flex flex-wrap gap-2">
                                {g.pares.map((par, k) => (
                                  <div key={k} className="grid gap-1 w-16">
                                    {par.map((n, l) => (
                                      <label key={l}>
                                        {l ? "EU" : "Orig."}
                                        <input
                                          type="number"
                                          value={n || ""}
                                          onChange={(ev) =>
                                            pares(
                                              g.pares!.map((v, m) =>
                                                v.map((val, t) =>
                                                  m === k && t === l
                                                    ? Number(ev.target.value)
                                                    : val,
                                                ),
                                              ),
                                            )
                                          }
                                        />
                                      </label>
                                    ))}
                                    <button
                                      disabled={g.pares!.length === 1}
                                      aria-label="Remover par"
                                      onClick={() =>
                                        pares(
                                          g
                                            .pares!.filter((_, m) => m !== k)
                                            .map((v) => [...v]),
                                        )
                                      }
                                    >
                                      −
                                    </button>
                                  </div>
                                ))}
                                {g.pares.length < 6 && (
                                  <button
                                    onClick={() =>
                                      pares([
                                        ...g.pares!.map((v) => [...v]),
                                        [0, 0],
                                      ])
                                    }
                                  >
                                    + Par
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {id !== "acessorios" && a.faixas.length < 20 && (
                        <button
                          onClick={() =>
                            faixas(a.id, [
                              ...a.faixas,
                              id === "sapatos"
                                ? { label: "0", price: 0, pares: [[0, 0]] }
                                : { label: null, price: 0 },
                            ])
                          }
                        >
                          <Plus size={16} />
                          Adicionar grupo
                        </button>
                      )}
                    </div>
                  </div>
                </section>
              );
            })}
          </>
        ) : aba === "Secções" ? (
          e.seccoes.map((c, i) => {
            const titulo = conteudo(e.visual ?? {}, "nome-" + c.id);
            const ref = categorias.find((x) => x.id === c.id)!;
            const ajustar = (patch: Partial<typeof c>) =>
              mudar({
                seccoes: e.seccoes.map((x) =>
                  x === c ? { ...c, ...patch } : x,
                ),
              });
            return (
              <section className="cartao" key={c.id}>
                <div
                  className="linha rounded-xl p-4"
                  style={{ background: c.tom, color: c.acento }}
                >
                  <h2>
                    {String(i + 1).padStart(2, "0")} · {titulo}
                  </h2>
                  <Ordem
                    nome={titulo}
                    antes={i > 0}
                    depois={i < e.seccoes.length - 1}
                    mover={(d) =>
                      mudar({ seccoes: trocar(e.seccoes, i, i + d) })
                    }
                  />
                </div>
                <div className="grid gap-5 sm:grid-cols-[205px_1fr]">
                  {foto(
                    img(ref.imagem),
                    c.foto,
                    (url) => ajustar({ foto: url }),
                    true,
                  )}
                  <div>
                    <div className="flex gap-4 mb-4">
                      <label>
                        Fundo
                        <input
                          type="color"
                          value={c.tom}
                          onChange={(ev) => ajustar({ tom: ev.target.value })}
                        />
                      </label>
                      <label>
                        Título
                        <input
                          type="color"
                          value={c.acento}
                          onChange={(ev) =>
                            ajustar({ acento: ev.target.value })
                          }
                        />
                      </label>
                    </div>
                    <label>
                      Legenda
                      <input
                        value={c.legenda}
                        onChange={(ev) => ajustar({ legenda: ev.target.value })}
                      />
                    </label>
                  </div>
                </div>
              </section>
            );
          })
        ) : (
          (["telefones", "moradas"] as const).map((chave) => {
            const itens = e.contactos[chave];
            const atualizar = (valores: string[]) =>
              mudar({ contactos: { ...e.contactos, [chave]: valores } });
            return (
              <section key={chave} className="cartao">
                <h2>
                  {chave === "telefones"
                    ? "Telefones e WhatsApp (+258)"
                    : "Moradas das lojas"}
                </h2>
                {itens.map((item, i) => (
                  <div className="flex gap-2 flex-wrap" key={i}>
                    <input
                      className="min-w-0 flex-1 basis-48"
                      aria-label={`${chave} ${i + 1}`}
                      value={item}
                      onChange={(ev) =>
                        atualizar(
                          itens.map((v, j) => (i === j ? ev.target.value : v)),
                        )
                      }
                    />
                    <Ordem
                      nome={item}
                      antes={i > 0}
                      depois={i < itens.length - 1}
                      mover={(d) => atualizar(trocar(itens, i, i + d))}
                    />
                    <button
                      disabled={itens.length === 1}
                      aria-label={`Remover ${item}`}
                      onClick={() => atualizar(itens.filter((_, j) => i !== j))}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                <button
                  disabled={itens.length >= 15}
                  onClick={() => atualizar([...itens, ""])}
                >
                  + Adicionar {chave === "telefones" ? "telefone" : "morada"}
                </button>
              </section>
            );
          })
        )}
      </fieldset>
    </div>
  );
}
