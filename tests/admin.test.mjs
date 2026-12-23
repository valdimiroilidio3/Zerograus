import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { original, validar } from "../src/data/edicao.ts";

test("Valida catálogo de origem, fotografias, contactos, contraste, preços e pares", () => {
  assert.equal(validar(original), null);
  for (const alterar of [
    (e) => (e.artigos[0].faixas[0].price = -1),
    (e) => (e.artigos[0].faixas[0].label = null),
    (e) => (e.artigos[0].foto = "https://example.org/imagem"),
    (e) => e.artigos.find((p) => p.id === "sapatos").faixas[0].price++,
    (e) => (e.seccoes[0].tom = "#111111"),
    (e) => (e.seccoes[0] = e.seccoes[1]),
    (e) => (e.visual = { imagens: { loja: "https://example.org/photo.jpg" } }),
    (e) => (e.visual = { textos: { linha0: { movel: 500 } } }),
    (e) => (e.visual = { limite: -1 }),
    (e) => e.contactos.telefones.push("123"),
  ]) {
    const edicao = structuredClone(original);
    alterar(edicao);
    assert.ok(validar(edicao));
  }
});

test("PostgreSQL: apenas a equipa publica; só admin altera secções e contactos", async (t) => {
  const pg = new PGlite();
  t.after(() => pg.close());
  // Simula apenas o esquema de identidade fornecido pelo Supabase.
  await pg.exec(`
    create role authenticated; create role anon; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql as $$ select current_setting('test.id',true)::uuid $$;
    grant usage on schema auth to authenticated;
    insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');`);
  await pg.exec(
    readFileSync("supabase/migrations/202612210001_catalogo.sql", "utf8"),
  );
  await pg.exec(
    readFileSync("supabase/migrations/202612210002_visual.sql", "utf8"),
  );
  const visual = {
    limite: 2,
    textos: { linha0: { texto: "Início", movel: 32 } },
  };
  const publicarVisual = () =>
    pg.query("select * from zg_publicar_visual(2,$1,null,null,$2)", [
      JSON.stringify(original.artigos),
      JSON.stringify(visual),
    ]);
  await pg.exec(`insert into public.zg_equipa values
    ('00000000-0000-0000-0000-000000000001','editor'),
    ('00000000-0000-0000-0000-000000000002','admin'); set role anon;`);
  const publicar = (v = 0, admin = false, artigos = original.artigos) =>
    pg.query("select * from zg_publicar($1,$2,$3,$4)", [
      v,
      JSON.stringify(artigos),
      admin ? JSON.stringify(original.seccoes) : null,
      admin ? JSON.stringify(original.contactos) : null,
    ]);
  const negado = { code: "42501" };
  await assert.rejects(publicar(), negado);
  await assert.rejects(pg.query("select * from zg_equipa"), negado);
  await pg.exec("set role authenticated");
  await assert.rejects(publicar(), negado);
  await pg.exec(`set test.id='00000000-0000-0000-0000-000000000001'`);
  await assert.rejects(pg.exec("update zg_catalogo set versao=9"), negado);
  await assert.rejects(pg.exec("update zg_equipa set perfil='admin'"), negado);
  assert.equal((await pg.query("select * from zg_equipa")).rows.length, 1);
  await assert.rejects(publicar(0, true), negado);
  await assert.rejects(publicarVisual(), negado);
  const invalido = structuredClone(original.artigos);
  invalido[0].faixas[0].price = -1;
  await assert.rejects(publicar(0, false, invalido), /Produtos inválidos/);
  assert.equal((await publicar()).rows[0].versao, 1);
  await assert.rejects(publicar(), /CONFLITO/);
  await pg.exec(`set test.id='00000000-0000-0000-0000-000000000002'`);
  assert.equal((await publicar(1, true)).rows[0].versao, 2);
  assert.equal((await publicarVisual()).rows[0].versao, 3);
  await assert.rejects(publicarVisual(), /CONFLITO/);
  await pg.exec("set role anon");
  await assert.rejects(publicarVisual(), negado);
  const { rows } = await pg.query("select * from zg_catalogo");
  assert.equal(validar(rows[0]), null);
  assert.deepEqual(rows[0].visual, visual);
  assert.deepEqual(rows[0].contactos, original.contactos);
});
