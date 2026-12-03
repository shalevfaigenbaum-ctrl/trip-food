-- אוכל לטיולים — מסד נתונים
-- כל הגישה מהאתר עוברת דרך פונקציות (RPC). הטבלאות סגורות לגמרי מבחוץ.
-- כניסה: שם משתמש + סיסמה (bcrypt), טוקן סשן ל-30 יום.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ── טבלאות ──
create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  username text not null unique check (char_length(username) between 2 and 40 and username = btrim(username)),
  pass_hash text not null,
  role text not null check (role in ('admin', 'supplier')),
  created_at timestamptz not null default now()
);

create table if not exists suppliers (
  id uuid primary key default gen_random_uuid(),
  account_id uuid unique references accounts(id) on delete set null,
  name text not null check (length(trim(name)) between 1 and 80),
  cutoff time not null default '09:00',
  types text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  token text primary key,
  account_id uuid not null references accounts(id) on delete cascade,
  expires_at timestamptz not null default now() + interval '30 days'
);

create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references suppliers(id) on delete cascade,
  trip_date date not null,
  trip_no text not null check (length(trim(trip_no)) between 1 and 30),
  trip_type text not null,
  code text not null unique default upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8)),
  created_at timestamptz not null default now()
);
create index if not exists trips_date_idx on trips (trip_date);
create unique index if not exists trips_unique_no on trips (supplier_id, trip_date, trip_type, trip_no);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  phone text not null default '',
  source text not null default 'customer' check (source in ('customer', 'supplier', 'admin')),
  hotel text not null default '',
  pickup_time time,
  created_at timestamptz not null default now()
);
create index if not exists orders_trip_idx on orders (trip_id);

create table if not exists portions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product text not null check (product in ('falafel', 'sabich', 'omelette', 'tuna', 'schnitzel', 'shakshuka', 'arabsalad', 'tunasalad', 'malabi')),
  name text not null check (length(trim(name)) between 1 and 60),
  addons text[] not null default '{}' check (addons <@ array['hot', 'noonion', 'notahini', 'noveg']),
  created_at timestamptz not null default now()
);
create index if not exists portions_order_idx on portions (order_id);

alter table accounts enable row level security;
alter table suppliers enable row level security;
alter table sessions enable row level security;
alter table trips enable row level security;
alter table orders enable row level security;
alter table portions enable row level security;
-- אין policies בכוונה: anon/authenticated לא קוראים ולא כותבים ישירות.

-- ── עזר פנימי ──
create or replace function _bkk_today() returns date
language sql stable set search_path = public as $$ select (now() at time zone 'Asia/Bangkok')::date $$;

-- סגירת הזמנות: יום לפני הטיול, בשעת הסגירה של הספק, שעון בנגקוק
create or replace function _deadline(p_trip_date date, p_cutoff time) returns timestamptz
language sql immutable set search_path = public as $$ select ((p_trip_date - 1) + p_cutoff) at time zone 'Asia/Bangkok' $$;

create or replace function _acct(p_token text) returns accounts
language plpgsql stable security definer set search_path = public, extensions as $$
declare a accounts;
begin
  select ac.* into a from sessions s join accounts ac on ac.id = s.account_id
   where s.token = p_token and s.expires_at > now();
  if a.id is null then raise exception 'unauthorized' using errcode = '28000'; end if;
  if a.role = 'supplier' and not exists (select 1 from suppliers where account_id = a.id and active) then
    raise exception 'unauthorized' using errcode = '28000';
  end if;
  return a;
end $$;

-- האם החשבון רשאי לשנות מנות בטיול הזה: מנהל תמיד, ספק רק בטיול שלו ולפני הסגירה
create or replace function _can_edit(a accounts, p_trip uuid) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select case when a.role = 'admin' then exists (select 1 from trips where id = p_trip)
  else exists (
    select 1 from trips t join suppliers s on s.id = t.supplier_id
     where t.id = p_trip and s.account_id = a.id and now() < _deadline(t.trip_date, s.cutoff))
  end
$$;

create or replace function _me_json(a accounts) returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object('role', a.role, 'username', a.username) ||
    coalesce((select jsonb_build_object('supplier_id', s.id, 'name', s.name,
                'cutoff', to_char(s.cutoff, 'HH24:MI'), 'types', to_jsonb(s.types))
              from suppliers s where s.account_id = a.id), jsonb_build_object('name', 'מטבח'))
$$;

-- ── כניסה ──
create or replace function login(p_username text, p_password text) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a accounts; t text;
begin
  select * into a from accounts where username = lower(trim(p_username));
  if a.id is null or a.pass_hash <> crypt(p_password, a.pass_hash) then
    perform pg_sleep(0.4);
    raise exception 'bad_login';
  end if;
  if a.role = 'supplier' and not exists (select 1 from suppliers where account_id = a.id and active) then
    raise exception 'bad_login';
  end if;
  delete from sessions where expires_at < now();
  t := encode(gen_random_bytes(32), 'hex');
  insert into sessions (token, account_id) values (t, a.id);
  return _me_json(a) || jsonb_build_object('token', t);
end $$;

create or replace function logout(p_token text) returns void
language sql volatile security definer set search_path = public, extensions as $$
  delete from sessions where token = p_token
$$;

create or replace function me(p_token text) returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select _me_json(_acct(p_token))
$$;

create or replace function change_password(p_token text, p_old text, p_new text) returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a accounts := _acct(p_token);
begin
  if a.pass_hash <> crypt(p_old, a.pass_hash) then raise exception 'bad_password'; end if;
  if length(p_new) < 6 then raise exception 'short_password'; end if;
  update accounts set pass_hash = crypt(p_new, gen_salt('bf')) where id = a.id;
  delete from sessions where account_id = a.id and token <> p_token;
end $$;

-- ── ניהול ספקים (מנהל בלבד) ──
create or replace function admin_suppliers(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare a accounts := _acct(p_token);
begin
  if a.role <> 'admin' then raise exception 'forbidden'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', s.id, 'name', s.name, 'cutoff', to_char(s.cutoff, 'HH24:MI'), 'types', to_jsonb(s.types),
      'active', s.active, 'username', ac.username,
      'trip_count', (select count(*) from trips t where t.supplier_id = s.id)) order by s.created_at)
    from suppliers s left join accounts ac on ac.id = s.account_id), '[]'::jsonb);
end $$;

create or replace function admin_save_supplier(
  p_token text, p_id uuid, p_name text, p_cutoff time, p_types text[],
  p_username text, p_password text, p_active boolean default true
) returns uuid
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a accounts := _acct(p_token); sid uuid := p_id; aid uuid; uname text := lower(trim(coalesce(p_username, '')));
  clean text[];
begin
  if a.role <> 'admin' then raise exception 'forbidden'; end if;
  select coalesce(array_agg(distinct trim(x)) filter (where trim(x) <> ''), '{}') into clean from unnest(coalesce(p_types, '{}')) x;
  if char_length(uname) not between 2 and 40 then raise exception 'bad_username'; end if;
  if exists (select 1 from accounts where username = uname
             and id is distinct from (select account_id from suppliers where id = sid)) then
    raise exception 'username_taken';
  end if;
  if sid is null then
    if coalesce(length(p_password), 0) < 6 then raise exception 'short_password'; end if;
    insert into accounts (username, pass_hash, role) values (uname, crypt(p_password, gen_salt('bf')), 'supplier') returning id into aid;
    insert into suppliers (account_id, name, cutoff, types, active)
      values (aid, trim(p_name), coalesce(p_cutoff, '09:00'), clean, coalesce(p_active, true)) returning id into sid;
  else
    update suppliers set name = trim(p_name), cutoff = coalesce(p_cutoff, cutoff), types = clean,
      active = coalesce(p_active, active) where id = sid returning account_id into aid;
    if not found then raise exception 'not_found'; end if;
    update accounts set username = uname where id = aid;
    if coalesce(p_password, '') <> '' then
      if length(p_password) < 6 then raise exception 'short_password'; end if;
      update accounts set pass_hash = crypt(p_password, gen_salt('bf')) where id = aid;
      delete from sessions where account_id = aid;
    end if;
    if not coalesce(p_active, true) then delete from sessions where account_id = aid; end if;
  end if;
  return sid;
end $$;

-- ── טיולים ──
-- מנהל: כל הטיולים. ספק: רק שלו. כולל הזמנות ומנות.
create or replace function get_trips(p_token text, p_from date default null) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare a accounts := _acct(p_token);
begin
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', t.id, 'code', t.code, 'trip_date', t.trip_date, 'trip_no', t.trip_no, 'trip_type', t.trip_type,
      'supplier_id', s.id, 'supplier_name', s.name,
      'deadline', _deadline(t.trip_date, s.cutoff),
      'is_open', now() < _deadline(t.trip_date, s.cutoff),
      'orders', coalesce((select jsonb_agg(jsonb_build_object(
          'id', o.id, 'phone', o.phone, 'hotel', o.hotel, 'pickup_time', to_char(o.pickup_time, 'HH24:MI'), 'source', o.source, 'created_at', o.created_at,
          'portions', coalesce((select jsonb_agg(jsonb_build_object(
              'id', p.id, 'product', p.product, 'name', p.name, 'addons', to_jsonb(p.addons)) order by p.created_at)
            from portions p where p.order_id = o.id), '[]'::jsonb)) order by o.pickup_time nulls last, o.created_at)
        from orders o where o.trip_id = t.id), '[]'::jsonb)
    ) order by t.trip_date, s.name, t.trip_no)
    from trips t join suppliers s on s.id = t.supplier_id
   where t.trip_date >= coalesce(p_from, _bkk_today())
     and (a.role = 'admin' or s.account_id = a.id)), '[]'::jsonb);
end $$;

create or replace function create_trip(p_token text, p_date date, p_no text, p_type text) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a accounts := _acct(p_token); s suppliers; t trips;
begin
  select * into s from suppliers where account_id = a.id;
  if s.id is null then raise exception 'forbidden'; end if;
  if p_date is null or p_date <= _bkk_today() then raise exception 'bad_date'; end if;
  if now() >= _deadline(p_date, s.cutoff) then raise exception 'too_late'; end if;
  if coalesce(trim(p_no), '') = '' then raise exception 'bad_trip_no'; end if;
  if not (trim(p_type) = any (s.types)) then raise exception 'bad_type'; end if;
  if exists (select 1 from trips where supplier_id = s.id and trip_date = p_date and trip_type = trim(p_type) and trip_no = trim(p_no)) then
    raise exception 'duplicate_trip';
  end if;
  insert into trips (supplier_id, trip_date, trip_no, trip_type) values (s.id, p_date, trim(p_no), trim(p_type)) returning * into t;
  return jsonb_build_object('id', t.id, 'code', t.code);
end $$;

create or replace function delete_trip(p_token text, p_trip uuid) returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a accounts := _acct(p_token);
begin
  if not _can_edit(a, p_trip) then raise exception 'locked'; end if;
  delete from trips where id = p_trip;
end $$;

-- ── מנות (ספק לפני הסגירה, מנהל תמיד) ──
-- p_id ריק = מנה חדשה בהזמנה חדשה
create or replace function save_portion(
  p_token text, p_id uuid, p_trip uuid, p_phone text, p_product text, p_name text, p_addons text[],
  p_hotel text default null, p_pickup time default null
) returns uuid
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a accounts := _acct(p_token); oid uuid; tid uuid; pid uuid := p_id;
begin
  if pid is null then
    tid := p_trip;
  else
    select o.trip_id, o.id into tid, oid from portions p join orders o on o.id = p.order_id where p.id = pid;
    if tid is null then raise exception 'not_found'; end if;
  end if;
  if not _can_edit(a, tid) then raise exception 'locked'; end if;
  if pid is null then
    insert into orders (trip_id, phone, hotel, pickup_time, source)
      values (tid, trim(coalesce(p_phone, '')), left(trim(coalesce(p_hotel, '')), 80), p_pickup, a.role) returning id into oid;
    insert into portions (order_id, product, name, addons) values (oid, p_product, trim(p_name), coalesce(p_addons, '{}')) returning id into pid;
  else
    update portions set product = p_product, name = trim(p_name), addons = coalesce(p_addons, '{}') where id = pid;
    update orders set phone = trim(coalesce(p_phone, '')), hotel = left(trim(coalesce(p_hotel, '')), 80), pickup_time = p_pickup where id = oid;
  end if;
  return pid;
end $$;

create or replace function delete_portion(p_token text, p_id uuid) returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a accounts := _acct(p_token); oid uuid; tid uuid;
begin
  select o.id, o.trip_id into oid, tid from portions p join orders o on o.id = p.order_id where p.id = p_id;
  if tid is null then return; end if;
  if not _can_edit(a, tid) then raise exception 'locked'; end if;
  delete from portions where id = p_id;
  delete from orders where id = oid and not exists (select 1 from portions where order_id = oid);
end $$;

-- ── לקוח (בלי כניסה, דרך קוד הטיול שבלינק) ──
create or replace function public_trip(p_code text) returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object('trip_no', t.trip_no, 'trip_type', t.trip_type, 'trip_date', t.trip_date,
    'supplier_name', s.name, 'deadline', _deadline(t.trip_date, s.cutoff),
    'is_open', now() < _deadline(t.trip_date, s.cutoff) and s.active)
  from trips t join suppliers s on s.id = t.supplier_id
  where t.code = upper(trim(p_code))
$$;

create or replace function place_order(p_code text, p_phone text, p_items jsonb, p_hotel text default '', p_pickup time default null) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare t trips; s suppliers; oid uuid; it jsonb; n int := 0;
begin
  select * into t from trips where code = upper(trim(p_code));
  if t.id is null then raise exception 'not_found'; end if;
  select * into s from suppliers where id = t.supplier_id;
  if not s.active or now() >= _deadline(t.trip_date, s.cutoff) then raise exception 'closed'; end if;
  if length(trim(coalesce(p_phone, ''))) < 5 then raise exception 'bad_phone'; end if;
  if length(trim(coalesce(p_hotel, ''))) < 2 then raise exception 'bad_hotel'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 30 then raise exception 'bad_items'; end if;
  insert into orders (trip_id, phone, hotel, pickup_time, source)
    values (t.id, left(trim(p_phone), 40), left(trim(p_hotel), 80), p_pickup, 'customer') returning id into oid;
  for it in select * from jsonb_array_elements(p_items) loop
    insert into portions (order_id, product, name, addons)
    values (oid, it->>'product', left(trim(it->>'name'), 60),
            coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(it->'addons', '[]'::jsonb)) x), '{}'));
    n := n + 1;
  end loop;
  return jsonb_build_object('order_id', oid, 'count', n);
end $$;

-- ── הרשאות ──
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  login(text, text), logout(text), me(text), change_password(text, text, text),
  admin_suppliers(text), admin_save_supplier(text, uuid, text, time, text[], text, text, boolean),
  get_trips(text, date), create_trip(text, date, text, text), delete_trip(text, uuid),
  save_portion(text, uuid, uuid, text, text, text, text[], text, time), delete_portion(text, uuid),
  public_trip(text), place_order(text, text, jsonb, text, time)
to anon, authenticated;
