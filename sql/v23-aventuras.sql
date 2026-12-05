-- Misiones OS v23: retos creativos, mini-clases en video, premio por racha y modo dúo (solo aditivo)
create table if not exists bonos (
  id bigserial primary key,
  nino_id uuid not null references ninos(id) on delete cascade,
  ref text not null,
  motivo text,
  xp integer not null check (xp between 1 and 200),
  created_at timestamptz not null default now(),
  unique (nino_id, ref)
);
alter table bonos enable row level security;
create policy "lectura bonos" on bonos for select to anon using (true);
create policy "bonos de la app" on bonos for insert to anon with check (xp <= 50 and ref ~ '^(video|duo):');

-- Avisos push pendientes (los manda la función enviar-recordatorios). rol: padre | nino
create table if not exists avisos_push (
  id bigserial primary key,
  rol text not null default 'padre' check (rol in ('padre','nino')),
  nino_id uuid references ninos(id) on delete cascade,
  titulo text not null,
  cuerpo text,
  enviada boolean not null default false,
  created_at timestamptz not null default now()
);
alter table avisos_push enable row level security;

create table if not exists retos_entregas (
  id bigserial primary key,
  nino_id uuid not null references ninos(id) on delete cascade,
  semana date not null,
  reto_id text not null,
  titulo text,
  foto_url text,
  nota text,
  estrellas integer check (estrellas between 1 and 3),
  comentario text,
  created_at timestamptz not null default now(),
  calificado_at timestamptz,
  unique (nino_id, semana)
);
alter table retos_entregas enable row level security;
create policy "lectura retos" on retos_entregas for select to anon using (true);

create table if not exists premio_racha (
  nino_id uuid primary key references ninos(id) on delete cascade,
  premio text not null,
  dias integer not null default 7 check (dias between 3 and 30),
  updated_at timestamptz not null default now()
);
alter table premio_racha enable row level security;
create policy "lectura premio" on premio_racha for select to anon using (true);

create table if not exists premios_ganados (
  id bigserial primary key,
  nino_id uuid not null references ninos(id) on delete cascade,
  premio text not null,
  dias integer not null,
  hasta date not null,
  entregado boolean not null default false,
  created_at timestamptz not null default now(),
  entregado_at timestamptz,
  unique (nino_id, hasta)
);
alter table premios_ganados enable row level security;
create policy "lectura premios" on premios_ganados for select to anon using (true);

create table if not exists duo_avance (
  id bigserial primary key,
  semana date not null,
  mision text not null,
  nino_id uuid not null references ninos(id) on delete cascade,
  foto_url text,
  created_at timestamptz not null default now(),
  unique (semana, mision, nino_id)
);
alter table duo_avance enable row level security;
create policy "lectura duo" on duo_avance for select to anon using (true);
create policy "marcar duo" on duo_avance for insert to anon with check (true);

-- Un día cuenta para el premio si hizo al menos la mitad de sus misiones de ese día
create or replace function dia_cumplido(p_nino uuid, p_dia date) returns boolean
language sql stable security definer set search_path = public as $$
  with esp as (
    select count(*) n from misiones m
    where m.activa and (m.dias is null or extract(dow from p_dia)::int = any(m.dias))
      and (m.fecha_unica is null or m.fecha_unica = p_dia)
  ), hechas as (
    select count(distinct c.mision_id) n from completados c where c.nino_id = p_nino and c.fecha = p_dia
  )
  select (select n from hechas) > 0 and (select n from hechas) * 2 >= (select n from esp);
$$;

create or replace function racha_premio(p_nino uuid) returns integer
language plpgsql stable security definer set search_path = public as $$
declare d date := (now() at time zone 'America/Bogota')::date; n int := 0; tope date;
begin
  select max(hasta) into tope from premios_ganados where nino_id = p_nino;
  if not dia_cumplido(p_nino, d) then d := d - 1; end if;
  while (tope is null or d > tope) and dia_cumplido(p_nino, d) and n < 400 loop
    n := n + 1; d := d - 1;
  end loop;
  return n;
end $$;

create or replace function reclamar_premio(p_nino uuid) returns text
language plpgsql security definer set search_path = public as $$
declare p record; r int; hoy date := (now() at time zone 'America/Bogota')::date; nom text; nuevo bigint;
begin
  select * into p from premio_racha where nino_id = p_nino;
  if p is null then return 'sin_premio'; end if;
  r := racha_premio(p_nino);
  if r < p.dias then return 'falta:' || (p.dias - r); end if;
  insert into premios_ganados(nino_id, premio, dias, hasta) values (p_nino, p.premio, p.dias, hoy)
    on conflict (nino_id, hasta) do nothing returning id into nuevo;
  if nuevo is not null then
    select nombre into nom from ninos where id = p_nino;
    insert into avisos_push(rol, titulo, cuerpo) values ('padre', '🏆 ' || coalesce(nom, 'Un hermanito') || ' ganó su premio', p.dias || ' días seguidos cumpliendo. Premio: ' || p.premio);
  end if;
  return 'ok';
end $$;

create or replace function poner_premio(p_pin text, p_nino uuid, p_premio text, p_dias int) returns text
language plpgsql security definer set search_path = public as $$
begin
  if p_pin is distinct from (select valor from config where clave = 'pin_padre') then raise exception 'PIN incorrecto'; end if;
  if coalesce(trim(p_premio), '') = '' then delete from premio_racha where nino_id = p_nino; return 'borrado'; end if;
  insert into premio_racha(nino_id, premio, dias, updated_at) values (p_nino, left(trim(p_premio), 120), greatest(3, least(30, coalesce(p_dias, 7))), now())
    on conflict (nino_id) do update set premio = excluded.premio, dias = excluded.dias, updated_at = now();
  return 'ok';
end $$;

create or replace function entregar_premio(p_pin text, p_id bigint) returns text
language plpgsql security definer set search_path = public as $$
begin
  if p_pin is distinct from (select valor from config where clave = 'pin_padre') then raise exception 'PIN incorrecto'; end if;
  update premios_ganados set entregado = true, entregado_at = now() where id = p_id;
  return 'ok';
end $$;

create or replace function entregar_reto(p_nino uuid, p_semana date, p_reto text, p_titulo text, p_foto text, p_nota text) returns text
language plpgsql security definer set search_path = public as $$
declare nom text; ya record;
begin
  select * into ya from retos_entregas where nino_id = p_nino and semana = p_semana;
  if ya.estrellas is not null then return 'calificado'; end if;
  insert into retos_entregas(nino_id, semana, reto_id, titulo, foto_url, nota)
    values (p_nino, p_semana, left(p_reto, 40), left(p_titulo, 120), p_foto, left(p_nota, 400))
    on conflict (nino_id, semana) do update set reto_id = excluded.reto_id, titulo = excluded.titulo,
      foto_url = excluded.foto_url, nota = excluded.nota, created_at = now();
  select nombre into nom from ninos where id = p_nino;
  insert into avisos_push(rol, titulo, cuerpo) values ('padre', '🎨 ' || coalesce(nom, 'Un hermanito') || ' entregó su reto creativo', coalesce(p_titulo, '') || '. Entra al panel y dale sus estrellas.');
  return 'ok';
end $$;

create or replace function calificar_reto(p_pin text, p_id bigint, p_estrellas int, p_comentario text) returns text
language plpgsql security definer set search_path = public as $$
declare e record;
begin
  if p_pin is distinct from (select valor from config where clave = 'pin_padre') then raise exception 'PIN incorrecto'; end if;
  if p_estrellas not between 1 and 3 then raise exception 'estrellas 1 a 3'; end if;
  update retos_entregas set estrellas = p_estrellas, comentario = left(p_comentario, 300), calificado_at = now() where id = p_id returning * into e;
  if e is null then return 'no_existe'; end if;
  insert into bonos(nino_id, ref, motivo, xp) values (e.nino_id, 'reto:' || e.id, 'Reto creativo: ' || coalesce(e.titulo, ''), p_estrellas * 30)
    on conflict (nino_id, ref) do update set xp = excluded.xp;
  insert into avisos_push(rol, nino_id, titulo, cuerpo) values ('nino', e.nino_id, '⭐ Daniel vio tu reto', 'Te dio ' || repeat('⭐', p_estrellas) || ' y ' || (p_estrellas * 30) || ' monedas. ' || coalesce(left(p_comentario, 120), ''));
  return 'ok';
end $$;

-- Dúo: si solo uno ha hecho su parte, avisar al otro; si ya están los dos, avisar a Daniel
create or replace function duo_aviso() returns trigger
language plpgsql security definer set search_path = public as $$
declare total int; nom text;
begin
  select count(distinct nino_id) into total from duo_avance where semana = new.semana and mision = new.mision;
  select nombre into nom from ninos where id = new.nino_id;
  if total >= 2 then
    insert into avisos_push(rol, titulo, cuerpo) values ('padre', '🤝 Misión en dúo lograda', 'Frank y Valentina terminaron juntos: ' || new.mision);
  else
    insert into avisos_push(rol, nino_id, titulo, cuerpo)
      select 'nino', n.id, '🤝 ' || coalesce(nom, 'Tu hermano') || ' ya hizo su parte', 'Misión en dúo: ' || new.mision || '. ¡Te espera para ganar las monedas!'
      from ninos n where n.id <> new.nino_id;
  end if;
  return new;
end $$;
drop trigger if exists duo_aviso_t on duo_avance;
create trigger duo_aviso_t after insert on duo_avance for each row execute function duo_aviso();

revoke execute on function dia_cumplido(uuid, date) from public, anon;
grant execute on function racha_premio(uuid), reclamar_premio(uuid), poner_premio(text, uuid, text, int), entregar_premio(text, bigint),
  entregar_reto(uuid, date, text, text, text, text), calificar_reto(text, bigint, int, text) to anon;
