begin;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.admin_users(user_id uuid primary key references auth.users(id) on delete cascade);
create table public.workspace(singleton boolean primary key check(singleton),revision bigint not null,data jsonb not null);
create table public.editions(revision bigint primary key,created_at timestamptz not null default now(),data jsonb not null,note text not null);
alter table private.admin_users enable row level security;
alter table public.workspace enable row level security;
alter table public.editions enable row level security;
revoke all on public.workspace,public.editions,private.admin_users from public,anon,authenticated;
grant select on public.editions to anon,authenticated;
grant select on public.workspace to authenticated;
create function private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
select exists(select from private.admin_users where user_id=auth.uid())
$$;
revoke all on function private.is_admin() from public,anon;
grant execute on function private.is_admin() to authenticated;
create policy read_editions on public.editions for select to anon,authenticated using(true);
create policy read_workspace on public.workspace for select to authenticated using((select private.is_admin()));

create function private.valid_book(b jsonb,template jsonb) returns boolean language plpgsql set search_path='' as $$
declare r jsonb; m jsonb:=b->'money'; k text; n numeric;
begin
if jsonb_typeof(b)<>'object' or length(b::text)>800000 or not (b ?& array['categories','rules','settings','money']) or
b-array['categories','rules','settings','money'] <> '{}'::jsonb or
jsonb_typeof(b->'rules')<>'array' or jsonb_typeof(b->'categories')<>'array'
or jsonb_array_length(b->'rules')>500 or jsonb_array_length(b->'categories') not between 1 and 500 then return false; end if;
foreach k in array array['settings','money'] loop
if jsonb_typeof(b->k)<>'object' or (select array_agg(key order by key) from jsonb_object_keys(b->k) key)
is distinct from (select array_agg(key order by key) from jsonb_object_keys(template->k) key) then return false; end if;
end loop;
if position('{beitrag}' in b->'settings'->>'annual')=0 or position('{beitrag}' in b->'settings'->>'daily')=0 or position('{preis}' in b->'settings'->>'daily')=0 then return false;end if;
if exists(select from jsonb_each(b->'settings') where jsonb_typeof(value)<>'string' or length(btrim(value#>>'{}')) not between 1 and 500)
or exists(select from jsonb_array_elements(b->'categories') where jsonb_typeof(value)<>'string' or length(btrim(value#>>'{}')) not between 1 and 200)
or exists(select from jsonb_array_elements(b->'categories') group by value having count(*)>1) then return false; end if;
for r in select value from jsonb_each(m) loop
if jsonb_typeof(r)<>'number' then return false; end if;
n:=r::numeric;
if n<0 or n>10000000 or n<>round(n,2) then return false; end if;
end loop;
if (m->>'managers')::numeric<1 or (m->>'managers')::numeric<>trunc((m->>'managers')::numeric) then return false; end if;
for r in select value from jsonb_array_elements(b->'rules') loop
if jsonb_typeof(r)<>'object' or not (r ?& array['id','number','category','title','body','penalty','status']) or
r-array['id','number','category','title','body','penalty','status']<>'{}'::jsonb or
jsonb_typeof(r->'id')<>'string' or r->>'id' !~ '^gebot-[a-z0-9-]{1,60}$'
or jsonb_typeof(r->'title')<>'string' or length(btrim(r->>'title')) not between 1 and 200
or jsonb_typeof(r->'body')<>'string' or length(btrim(r->>'body')) not between 1 and 30000
or jsonb_typeof(r->'penalty')<>'boolean' or jsonb_typeof(r->'status')<>'string'
or r->>'status' not in ('draft','public','archive')
or jsonb_typeof(r->'number')<>'number' or r->>'number' !~ '^[1-9][0-9]{0,3}$' or (r->>'number')::int>3999
or jsonb_typeof(r->'category')<>'number' or r->>'category' !~ '^[0-9]{1,3}$' or (r->>'category')::int>=jsonb_array_length(b->'categories') then return false; end if;
end loop;
return not exists(select from jsonb_array_elements(b->'rules') group by value->>'id' having count(*)>1)
and not exists(select from jsonb_array_elements(b->'rules') where value->>'status'='public' group by value->>'number' having count(*)>1);
end $$;
revoke all on function private.valid_book(jsonb,jsonb) from public,anon,authenticated;

create function public.save_book(expected bigint,book jsonb,release_now boolean,description text)
returns void language plpgsql security definer set search_path='' as $$
declare rev bigint; prior jsonb; edition jsonb; kept jsonb;
begin
if not private.is_admin() then raise exception 'Kein Ratsmitglied'; end if;
select revision into rev from public.workspace where singleton for update;
if rev is null or expected is distinct from rev then raise exception 'Zwischenzeitlich geändert. Exportieren und neu laden.';end if;
select data into strict prior from public.editions order by revision desc limit 1;
if private.valid_book(book,prior) is not true then raise exception 'Ungültige Eingaben';end if;
if release_now then
if coalesce(length(btrim(description)),0) not between 1 and 300 then raise exception 'Beschreibung fehlt oder zu lang';end if;
select coalesce(jsonb_agg(case when x.value->>'status'='draft' then old.value else x.value end order by x.ord),'[]') into kept
from jsonb_array_elements(book->'rules') with ordinality x(value,ord)
left join jsonb_array_elements(prior->'rules') old on old.value->>'id'=x.value->>'id'
where x.value->>'status'='public' or (x.value->>'status'='draft' and old.value is not null);
edition:=jsonb_set(book,'{rules}',kept);
if edition=prior then raise exception 'Keine Änderung'; end if;
if private.valid_book(edition,prior) is not true then raise exception 'Nummern oder Tafeln kollidieren mit veröffentlichten Geboten'; end if;
insert into public.editions(revision,data,note) values(rev+1,edition,description);
end if;
update public.workspace set revision=rev+1,data=book where singleton;
end $$;
revoke all on function public.save_book(bigint,jsonb,boolean,text) from public,anon;
grant execute on function public.save_book(bigint,jsonb,boolean,text) to authenticated;
commit;
