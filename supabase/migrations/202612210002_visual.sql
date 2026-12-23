begin;
alter table public.zg_catalogo add column visual jsonb not null default '{}';
create function public.zg_publicar_visual(base integer, produtos jsonb, categorias jsonb, lojas jsonb, design jsonb)
returns table(versao integer, atualizado timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.zg_equipa where utilizador=auth.uid() and perfil='admin') then
    raise insufficient_privilege;
  end if;
  if jsonb_typeof(design) is distinct from 'object' or octet_length(design::text)>3200000 then
    raise exception 'Configuração visual inválida';
  end if;
  return query select * from public.zg_publicar(base, produtos, categorias, lojas);
  update public.zg_catalogo set visual=design where id;
end $$;
revoke all on function public.zg_publicar_visual(integer,jsonb,jsonb,jsonb,jsonb) from public, anon;
grant execute on function public.zg_publicar_visual(integer,jsonb,jsonb,jsonb,jsonb) to authenticated;
commit;
