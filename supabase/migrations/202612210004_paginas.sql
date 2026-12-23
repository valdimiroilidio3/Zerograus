begin;
create table public.zg_paginas (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$' and slug not in ('admin','api','index','assets','prever')),
  nome text not null check (length(trim(nome)) between 1 and 90),
  publicada boolean not null default false,
  versao integer not null default 1,
  atualizado timestamptz not null default now(),
  edicao jsonb not null check (jsonb_typeof(edicao)='object' and octet_length(edicao::text)<=14000000)
);
alter table public.zg_paginas enable row level security;
revoke all on public.zg_paginas from public, anon, authenticated;
grant select on public.zg_paginas to authenticated;
create policy equipa_paginas on public.zg_paginas for select to authenticated using
  (exists (select 1 from public.zg_equipa where utilizador=auth.uid() and perfil='admin'));

create function public.zg_guardar_pagina(caminho text, escola text, base integer, dados jsonb, publicar boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare reg public.zg_paginas;
begin
  if not exists (select 1 from public.zg_equipa where utilizador=auth.uid() and perfil='admin') then
    raise insufficient_privilege;
  end if;
  if jsonb_typeof(dados->'artigos') is distinct from 'array'
    or jsonb_typeof(dados->'seccoes') is distinct from 'array'
    or jsonb_typeof(dados->'contactos') is distinct from 'object'
    or not exists(select 1 from jsonb_array_elements(dados->'artigos') a where (a->>'oculto') is distinct from 'true')
    then raise exception 'Catálogo inválido'; end if;
  if base=0 then
    insert into public.zg_paginas(slug,nome,edicao) values (caminho,escola,dados) returning * into reg;
  else
    update public.zg_paginas set edicao=dados, nome=escola, publicada=publicar, atualizado=clock_timestamp(),versao=versao+1
      where slug=caminho and versao=base returning * into reg;
    if not found then raise exception 'CONFLITO'; end if;
  end if;
  return to_jsonb(reg)-'edicao';
end $$;
revoke all on function public.zg_guardar_pagina(text,text,integer,jsonb,boolean) from public, anon;
grant execute on function public.zg_guardar_pagina(text,text,integer,jsonb,boolean) to authenticated;

-- Sem listagem pública. O cliente recebe apenas os artigos visíveis da página pedida.
create function public.zg_ler_pagina(caminho text) returns jsonb
language sql stable security definer set search_path='' as $$
  select jsonb_set(p.edicao,'{artigos}',(
    select jsonb_agg(a order by pos) from jsonb_array_elements(p.edicao->'artigos') with ordinality t(a,pos)
    where (a->>'oculto') is distinct from 'true'
  )) || jsonb_build_object('versao',p.versao,'atualizado',p.atualizado,'escola',p.nome)
  from public.zg_paginas p where slug=caminho and publicada;
$$;
revoke all on function public.zg_ler_pagina(text) from public;
grant execute on function public.zg_ler_pagina(text) to anon, authenticated;
commit;
