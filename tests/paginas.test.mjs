import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { original, validar } from "../src/data/edicao.ts";
import {
  copiarPagina,
  visiveis,
  slugValido,
  proporSlug,
} from "../src/data/paginas.ts";

test("Cópias independentes, sem alterar preços, pesquisa ou secções de outras escolas", () => {
  const a = copiarPagina(original, "Colégio Emanuel"),
    b = copiarPagina(original, "Escola B");
  assert.equal(proporSlug(a.escola), "colegioemanuel");
  for (const slug of [
    "admin",
    "index",
    "assets",
    "../a",
    "a/b",
    "exemplo.org",
    "a-",
    "",
  ])
    assert.equal(slugValido(slug), false);
  assert.ok(slugValido("colegioemanuel"));
  a.artigos[0].faixas[0].price = 615;
  a.contactos.telefones.pop();
  a.seccoes[0].tom = "#eeeeee";
  assert.deepEqual(b.artigos, original.artigos);
  assert.deepEqual(b.contactos, original.contactos);
  assert.deepEqual(b.seccoes, original.seccoes);
  a.artigos.forEach((item) => (item.oculto = true));
  assert.match(validar(a), /visível/);
  a.artigos[0].oculto = false;
  assert.deepEqual(
    visiveis(a).seccoes.map((x) => x.id),
    ["calcas"],
  );
  assert.equal(visiveis(a).artigos.length, 1);
  assert.equal(validar(a), null);
});

test("Só administradores gerem páginas. A leitura pública exige o caminho exato de uma página publicada.", async (t) => {
  const pg = new PGlite();
  t.after(() => pg.close());
  await pg.exec(`create role anon;create role authenticated;create schema auth;create function auth.uid() returns uuid language sql as $$select current_setting('test.id',true)::uuid$$;grant usage on schema auth to authenticated;
 create table public.zg_equipa(utilizador uuid,perfil text);grant select on public.zg_equipa to authenticated;
 insert into zg_equipa values ('00000000-0000-0000-0000-000000000001','admin'),('00000000-0000-0000-0000-000000000002','editor');`);
  await pg.exec(
    readFileSync("supabase/migrations/202612210004_paginas.sql", "utf8"),
  );
  const e = copiarPagina(original, "Colégio Emanuel");
  e.artigos.forEach((a) => (a.oculto = a.id !== "sapatos-femininos"));
  const salvar = (v = 0, publicar = false, slug = "colegioemanuel") =>
    pg.query("select zg_guardar_pagina($1,$2,$3,$4,$5)", [
      slug,
      e.escola,
      v,
      JSON.stringify(e),
      publicar,
    ]);
  const ler = async (slug = "colegioemanuel") =>
    (await pg.query("select zg_ler_pagina($1) as dados", [slug])).rows[0].dados;
  const admin = () =>
    pg.exec(
      `set role authenticated;set test.id='00000000-0000-0000-0000-000000000001'`,
    );
  await admin();
  await assert.rejects(salvar(0, false, "admin"), { code: "23514" });
  await salvar();
  await assert.rejects(salvar(), { code: "23505" });
  await pg.exec("set role anon");
  assert.equal(await ler(), null);
  await assert.rejects(salvar(), { code: "42501" });
  await assert.rejects(pg.query("select * from zg_paginas"), { code: "42501" });
  await admin();
  await salvar(1, true);
  await assert.rejects(salvar(1, true), /CONFLITO/);
  await pg.exec(`set test.id='00000000-0000-0000-0000-000000000002'`);
  await assert.rejects(salvar(2), { code: "42501" });
  assert.equal((await pg.query("select * from zg_paginas")).rows.length, 0);
  await pg.exec("set role anon");
  assert.equal(await ler("outra"), null);
  const dados = await ler();
  assert.equal(dados.artigos.length, 1);
  assert.equal(validar(dados, true), null);
  await admin();
  await salvar(2, false);
  assert.equal(await ler(), null);
});
