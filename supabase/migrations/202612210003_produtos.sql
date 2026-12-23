-- Amplia a publicação sem reescrever os dados nem alterar as permissões.
begin;
create or replace function public.zg_publicar(base integer, produtos jsonb, categorias jsonb, lojas jsonb)
returns table(versao integer, atualizado timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  papel text;
  originais constant text[] := array[
    'calca','calca-khaki','calca-xadrez','calca-tervira','saia','saia-macacao',
    'saia-xadrez-normal','saia-xadrez-pregas','saia-aplic-zg','calcotes','calcotes-zg',
    'calcotes-ef','bermuda-zg','camisa-curta','camisa-curta-bord','camisa-comp',
    'camisa-comp-bord','fato-treino','fato-treino-bord','fato-treino-especial',
    'polo','polo-bord','tshirt-ef','plover','plover-bord','sapatos-femininos',
    'sapatos','meia','gravata','gorro','luvas','cascol','cinto-crianca','cinto-adulto'
  ];
  ids text[];
begin
  select perfil into papel from public.zg_equipa where utilizador = auth.uid();
  if papel is null or (papel <> 'admin' and (categorias is not null or lojas is not null)) then
    raise insufficient_privilege;
  end if;
  if jsonb_typeof(produtos) is distinct from 'array'
    or (categorias is not null and (jsonb_typeof(categorias) <> 'array' or jsonb_array_length(categorias) <> 10))
    or (lojas is not null and jsonb_typeof(lojas) <> 'object')
    or octet_length(produtos::text) > 6000000 or octet_length(categorias::text) > 4000000
    or octet_length(lojas::text) > 10000 then
    raise exception 'Formato ou dimensão inválida';
  end if;
  -- Não confiar apenas nos controlos de ficheiro e preço do browser.
  select array_agg(distinct a->>'id') into ids from jsonb_array_elements(produtos) a;
  if ids is null or not (ids @> originais) or cardinality(ids) <> jsonb_array_length(produtos)
    or exists (
      select 1 from jsonb_array_elements(produtos) a
      where not ((a->>'id') = any(originais))
      group by a->>'categoria',lower(regexp_replace(btrim(a->>'nome'),'[[:space:]]+',' ','g'))
      having count(*)>1
    )
    or exists (
      select 1 from public.zg_catalogo c, jsonb_array_elements(c.artigos) anterior
      where not ((anterior->>'id') = any(ids))
    )
    or exists (
      select 1 from jsonb_array_elements(produtos) a
      where jsonb_typeof(a->'id') is distinct from 'string'
        or (not ((a->>'id') = any(originais)) and (
          a->>'id' !~ '^novo-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
          or jsonb_typeof(a->'nome') is distinct from 'string'
          or length(btrim(a->>'nome')) not between 1 and 90
          or coalesce(a->>'categoria','') not in ('calcas','saias','calcotes','camisas','treino','polos','tshirts','puloveres','sapatos','acessorios')
          or (a->>'categoria' = 'acessorios' and (jsonb_array_length(a->'faixas') <> 1 or a#>'{faixas,0,label}' is distinct from 'null'::jsonb))
          or (a->>'categoria' = 'sapatos' and exists (
            select 1 from jsonb_array_elements(a->'faixas') f where jsonb_typeof(f->'pares') is distinct from 'array' or jsonb_array_length(f->'pares') not between 1 and 6
          ))
        ))
    )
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
