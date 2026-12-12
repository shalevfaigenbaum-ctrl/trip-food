-- כניסה מהירה בלי סיסמה (שלב בדיקות). מופעלת באתר דרך QUICK_LOGIN ב-config.js.
-- כדי לחזור לכניסה עם סיסמה: QUICK_LOGIN: false, ואפשר גם להסיר את ההרשאה לשתי הפונקציות האלה.

create or replace function public_suppliers() returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name) order by name), '[]'::jsonb)
  from suppliers where active and account_id is not null
$$;

create or replace function quick_login(p_supplier uuid default null) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a accounts; t text;
begin
  if p_supplier is null then
    select * into a from accounts where role = 'admin' order by created_at limit 1;
  else
    select ac.* into a from suppliers s join accounts ac on ac.id = s.account_id where s.id = p_supplier and s.active;
  end if;
  if a.id is null then raise exception 'not_found'; end if;
  delete from sessions where expires_at < now();
  t := encode(gen_random_bytes(32), 'hex');
  insert into sessions (token, account_id) values (t, a.id);
  return _me_json(a) || jsonb_build_object('token', t);
end $$;

-- ספק חדש בלי שם משתמש/סיסמה: נוצרים אוטומטית. בעריכה, שם משתמש ריק = בלי שינוי.
create or replace function admin_save_supplier(
  p_token text, p_id uuid, p_name text, p_cutoff time, p_types text[],
  p_username text, p_password text, p_active boolean default true
) returns uuid
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a accounts := _acct(p_token); sid uuid := p_id; aid uuid; uname text := lower(trim(coalesce(p_username, '')));
  pw text := coalesce(p_password, ''); clean text[];
begin
  if a.role <> 'admin' then raise exception 'forbidden'; end if;
  select coalesce(array_agg(distinct trim(x)) filter (where trim(x) <> ''), '{}') into clean from unnest(coalesce(p_types, '{}')) x;
  if uname = '' then
    if sid is null then uname := 'ספק-' || substr(md5(random()::text || clock_timestamp()::text), 1, 6);
    else select ac.username into uname from suppliers s join accounts ac on ac.id = s.account_id where s.id = sid; end if;
  end if;
  if char_length(coalesce(uname, '')) not between 2 and 40 then raise exception 'bad_username'; end if;
  if exists (select 1 from accounts where username = uname
             and id is distinct from (select account_id from suppliers where id = sid)) then
    raise exception 'username_taken';
  end if;
  if sid is null then
    if pw = '' then pw := encode(gen_random_bytes(12), 'hex'); end if;
    if length(pw) < 6 then raise exception 'short_password'; end if;
    insert into accounts (username, pass_hash, role) values (uname, crypt(pw, gen_salt('bf')), 'supplier') returning id into aid;
    insert into suppliers (account_id, name, cutoff, types, active)
      values (aid, trim(p_name), coalesce(p_cutoff, '09:00'), clean, coalesce(p_active, true)) returning id into sid;
  else
    update suppliers set name = trim(p_name), cutoff = coalesce(p_cutoff, cutoff), types = clean,
      active = coalesce(p_active, active) where id = sid returning account_id into aid;
    if not found then raise exception 'not_found'; end if;
    update accounts set username = uname where id = aid;
    if pw <> '' then
      if length(pw) < 6 then raise exception 'short_password'; end if;
      update accounts set pass_hash = crypt(pw, gen_salt('bf')) where id = aid;
      delete from sessions where account_id = aid;
    end if;
    if not coalesce(p_active, true) then delete from sessions where account_id = aid; end if;
  end if;
  return sid;
end $$;

revoke execute on function public_suppliers(), quick_login(uuid) from public;
grant execute on function public_suppliers(), quick_login(uuid) to anon, authenticated;
