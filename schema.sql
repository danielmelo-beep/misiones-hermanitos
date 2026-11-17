-- Misiones de Frank y Valentina — esquema de base de datos
-- Ejecutar en el proyecto de Supabase "misiones-hermanitos"

create table if not exists ninos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  color text not null default '#ff3d7f',
  avatar text not null default '🦸',
  creado_at timestamptz not null default now()
);

create table if not exists misiones (
  id serial primary key,
  nombre text not null,
  emoji text not null default '⭐',
  descripcion text,
  xp int not null default 10,
  requiere_foto boolean not null default false,
  activa boolean not null default true,
  orden int not null default 0
);

create table if not exists completados (
  id uuid primary key default gen_random_uuid(),
  nino_id uuid not null references ninos(id) on delete cascade,
  mision_id int not null references misiones(id) on delete cascade,
  fecha date not null default current_date,
  foto_url text,
  created_at timestamptz not null default now(),
  unique (nino_id, mision_id, fecha)
);

-- Seguridad: los niños no tienen cuenta, la app usa la clave anónima.
-- Solo pueden leer y registrar misiones; no pueden borrar ni editar.
alter table ninos enable row level security;
alter table misiones enable row level security;
alter table completados enable row level security;

create policy "lectura ninos" on ninos for select to anon using (true);
create policy "lectura misiones" on misiones for select to anon using (true);
create policy "lectura completados" on completados for select to anon using (true);
create policy "registrar completados" on completados for insert to anon with check (true);
-- Permite deshacer una misión marcada por error (ventana de ±1 día por diferencias de zona horaria)
create policy "borrar completados recientes" on completados for delete to anon
  using (fecha between current_date - 1 and current_date + 1);

-- Bucket para fotos de prueba
insert into storage.buckets (id, name, public)
values ('pruebas', 'pruebas', true)
on conflict (id) do nothing;

create policy "subir pruebas" on storage.objects for insert to anon
  with check (bucket_id = 'pruebas');
create policy "ver pruebas" on storage.objects for select to anon
  using (bucket_id = 'pruebas');

-- Datos iniciales
insert into ninos (nombre, color, avatar) values
  ('Frank', '#00e5ff', '🦖'),
  ('Valentina', '#ff3d7f', '🦄')
on conflict do nothing;

insert into misiones (nombre, emoji, descripcion, xp, requiere_foto, orden) values
  ('Ducha Turbo', '🚿', 'Bañarte y dejar el baño listo', 20, false, 1),
  ('Uniforme Listo', '👕', 'Organizar el uniforme para mañana', 15, true, 2),
  ('Zapatos Relucientes', '👟', 'Limpiar y secar los zapatos', 15, true, 3),
  ('Laboratorio de Tablas', '📚', 'Repasar las tablas de multiplicar', 25, false, 4),
  ('Misión Loza', '🍽️', 'Lavar la loza y dejarla escurrida', 20, true, 5),
  ('Cama Maestra', '🛏️', 'Tender la cama como nunca', 10, false, 6)
on conflict do nothing;

-- ===== v22: PIN por niño y tiempo de uso =====

-- PIN por niño (solo se lee por funciones; sin políticas para anon)
create table if not exists pins_nino (
  nino_id uuid primary key references ninos(id) on delete cascade,
  pin text not null,
  updated_at timestamptz not null default now()
);
alter table pins_nino enable row level security;

create table if not exists pin_intentos (
  id bigint generated always as identity primary key,
  nino_id uuid not null,
  created_at timestamptz not null default now()
);
alter table pin_intentos enable row level security;

create or replace function entrar_nino(p_nino uuid, p_pin text) returns text
language plpgsql security definer set search_path to 'public' as $$
declare v text; n int;
begin
  select pin into v from pins_nino where nino_id = p_nino;
  if v is null then return 'sin_pin'; end if;
  if p_pin is null or p_pin = '' then return 'pide_pin'; end if;
  select count(*) into n from pin_intentos where nino_id = p_nino and created_at > now() - interval '10 minutes';
  if n >= 8 then return 'espera'; end if;
  if p_pin = v then
    delete from pin_intentos where nino_id = p_nino;
    return 'ok';
  end if;
  insert into pin_intentos(nino_id) values (p_nino);
  return 'mal';
end $$;

create or replace function poner_pin_nino(p_pin text, p_nino uuid, p_nuevo text) returns text
language plpgsql security definer set search_path to 'public' as $$
begin
  if p_pin is distinct from (select valor from config where clave = 'pin_padre') then
    raise exception 'PIN incorrecto';
  end if;
  if not exists (select 1 from ninos where id = p_nino) then raise exception 'Niño no existe'; end if;
  if p_nuevo is null or p_nuevo = '' then
    delete from pins_nino where nino_id = p_nino;
    return 'quitado';
  end if;
  if p_nuevo !~ '^[0-9]{4}$' then raise exception 'El PIN debe tener 4 números'; end if;
  insert into pins_nino(nino_id, pin) values (p_nino, p_nuevo)
    on conflict (nino_id) do update set pin = excluded.pin, updated_at = now();
  delete from pin_intentos where nino_id = p_nino;
  return 'guardado';
end $$;

create or replace function pins_estado(p_pin text) returns table(nino_id uuid, tiene boolean)
language plpgsql security definer set search_path to 'public' as $$
begin
  if p_pin is distinct from (select valor from config where clave = 'pin_padre') then
    raise exception 'PIN incorrecto';
  end if;
  return query select n.id, exists(select 1 from pins_nino p where p.nino_id = n.id) from ninos n;
end $$;

-- Tiempo de uso por niño, día y sección
create table if not exists uso (
  nino_id uuid not null references ninos(id) on delete cascade,
  fecha date not null,
  seccion text not null,
  segundos integer not null default 0,
  primera timestamptz not null default now(),
  ultima timestamptz not null default now(),
  primary key (nino_id, fecha, seccion)
);
alter table uso enable row level security;
drop policy if exists "lectura uso" on uso;
create policy "lectura uso" on uso for select to anon using (true);

create or replace function sumar_uso(p_nino uuid, p_seccion text, p_seg integer) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if p_seg is null or p_seg < 1 or p_seccion is null or length(p_seccion) > 20 then return; end if;
  if not exists (select 1 from ninos where id = p_nino) then return; end if;
  insert into uso(nino_id, fecha, seccion, segundos)
    values (p_nino, (now() at time zone 'America/Bogota')::date, p_seccion, least(p_seg, 300))
  on conflict (nino_id, fecha, seccion)
    do update set segundos = uso.segundos + least(p_seg, 300), ultima = now();
end $$;

-- v22: el recordatorio corre cada 5 minutos (antes cada minuto) para gastar menos transferencia
-- select cron.alter_job(job_id := 1, schedule := '*/5 * * * *');
