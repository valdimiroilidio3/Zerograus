-- Apenas a equipa designada pelo proprietário pode publicar. Não usar user_metadata.
begin;
create table public.zg_equipa (
  utilizador uuid primary key references auth.users(id) on delete cascade,
  perfil text not null check (perfil in ('admin','editor'))
);
create table public.zg_catalogo (
  id boolean primary key default true check (id),
  versao integer not null default 0,
  atualizado timestamptz,
  artigos jsonb,
  seccoes jsonb,
  contactos jsonb
);
insert into public.zg_catalogo default values;

alter table public.zg_equipa enable row level security;
alter table public.zg_catalogo enable row level security;
revoke all on public.zg_equipa, public.zg_catalogo from public, anon, authenticated;
grant select on public.zg_catalogo to anon, authenticated;
grant select on public.zg_equipa to authenticated;
create policy leitura on public.zg_catalogo for select to anon, authenticated using (true);
create policy meu_perfil on public.zg_equipa for select to authenticated using (utilizador = (select auth.uid()));

-- Uma operação atómica, sem autorização para UPDATE direto, mesmo para admins.
create function public.zg_publicar(base integer, produtos jsonb, categorias jsonb, lojas jsonb)
returns table(versao integer, atualizado timestamptz)
language plpgsql security definer set search_path = '' as $$
declare papel text;
begin
  select perfil into papel from public.zg_equipa where utilizador = auth.uid();
  if papel is null or (papel <> 'admin' and (categorias is not null or lojas is not null)) then
    raise insufficient_privilege;
  end if;
  if jsonb_typeof(produtos) is distinct from 'array' or jsonb_array_length(produtos) <> 34
    or (categorias is not null and (jsonb_typeof(categorias) <> 'array' or jsonb_array_length(categorias) <> 10))
    or (lojas is not null and jsonb_typeof(lojas) <> 'object')
    or octet_length(produtos::text) > 6000000 or octet_length(categorias::text) > 4000000
    or octet_length(lojas::text) > 10000 then
    raise exception 'Formato ou dimensão inválida';
  end if;
  -- Não confiar apenas nos controlos de ficheiro e preço do browser.
  if (select count(distinct a->>'id') from jsonb_array_elements(produtos) a) <> 34
    or exists (
      select 1 from jsonb_array_elements(produtos) a
      where jsonb_typeof(a->'faixas') is distinct from 'array'
         or jsonb_array_length(a->'faixas') not between 1 and 20
         or (a ? 'foto' and (a->>'foto' not like 'data:image/webp;base64,UklGR%' or length(a->>'foto') > 165000))
         or exists (select 1 from jsonb_array_elements(a->'faixas') f
                    where jsonb_typeof(f->'price') is distinct from 'number'
                       or f->>'price' !~ '^[1-9][0-9]{0,6}$')
    ) or (select a->'faixas' from jsonb_array_elements(produtos) a where a->>'id'='sapatos')
      is distinct from (select a->'faixas' from jsonb_array_elements(produtos) a where a->>'id'='sapatos-femininos')
  then raise exception 'Produtos inválidos'; end if;
  return query update public.zg_catalogo c set artigos = produtos,
    seccoes = coalesce(categorias, c.seccoes), contactos = coalesce(lojas, c.contactos),
    versao = c.versao + 1, atualizado = clock_timestamp()
    where c.versao = base returning c.versao, c.atualizado;
  if not found then raise exception 'CONFLITO'; end if;
end $$;
revoke all on function public.zg_publicar(integer,jsonb,jsonb,jsonb) from public, anon;
grant execute on function public.zg_publicar(integer,jsonb,jsonb,jsonb) to authenticated;
commit;
