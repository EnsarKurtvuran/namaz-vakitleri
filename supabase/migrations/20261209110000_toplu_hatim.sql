-- Toplu hatim Supabase'te: davetli hatimler (aile, arkadaş) ve herkese açık hatimler (hatim arkadaşı).
-- Hesap yok: uygulama Supabase'e misafir olarak girer; kim olduğu auth.uid() ile bilinir.
-- Tablolara doğrudan erişim kapalı; her işlem aşağıdaki fonksiyonlardan geçer ve kurallar burada denetlenir
-- (telefondaki kurallar: src/core/hatim.ts).
--
-- Açık hatimlerde okuyanların adı hiç tutulmaz ve gösterilmez ("Bir kardeşin"); isteyen yalnızca ilini
-- gösterir (81 il adından biri). Hatmin adı niyetten üretilir; serbest yazı yok, böylece küfür ve reklam
-- girilemez. Alınıp 10 gün okunmayan cüz boşa düşer.

create table if not exists public.hatimler (
  id text primary key check (id ~ '^[a-z0-9]{8}$'),
  ad text not null check (char_length(ad) between 1 and 40),
  olusturan text not null check (char_length(olusturan) between 1 and 30),
  yonetici uuid references auth.users (id) on delete set null,
  yonetici_uye text check (yonetici_uye ~ '^[a-z0-9]{16}$'),
  hedef date,
  hedef_adi text check (hedef_adi is null or char_length(hedef_adi) <= 40),
  olusturuldu date not null default ((now() at time zone 'Europe/Istanbul')::date),
  acik boolean not null default false,
  niyet text check (niyet is null or niyet in ('genel', 'sifa', 'merhum', 'hayirli-is', 'ramazan', 'kandil')),
  tamamlandi timestamptz,
  guncellendi timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists hatimler_acik on public.hatimler (acik, tamamlandi) where acik;
create index if not exists hatimler_yonetici on public.hatimler (yonetici);

create table if not exists public.hatim_cuzleri (
  hatim_id text not null references public.hatimler (id) on delete cascade,
  n smallint not null check (n between 1 and 30),
  durum text not null default 'bos' check (durum in ('bos', 'okunuyor', 'okundu')),
  kim text check (kim is null or char_length(kim) <= 30),
  il text check (il is null or char_length(il) <= 20),
  uye uuid references auth.users (id) on delete set null,
  uye_kod text check (uye_kod is null or uye_kod ~ '^[a-z0-9]{16}$'),
  alindi timestamptz,
  okundu timestamptz,
  primary key (hatim_id, n)
);
create index if not exists hatim_cuzleri_uye on public.hatim_cuzleri (uye) where uye is not null;

comment on table public.hatimler is 'Toplu hatimler (davetli ve herkese açık). Erişim yalnızca hatim_* fonksiyonlarıyla.';
comment on table public.hatim_cuzleri is 'Hatimlerin 30 cüzü. Açık hatimlerde kim boştur; yalnızca isteğe bağlı il tutulur.';

alter table public.hatimler enable row level security;
alter table public.hatim_cuzleri enable row level security;
revoke all on table public.hatimler from anon, authenticated;
revoke all on table public.hatim_cuzleri from anon, authenticated;

-- İç yardımcılar (uygulamadan çağrılamaz) -----------------------------------------------------

create or replace function public._hatim_ad(p text, p_en_cok int)
returns text language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(coalesce(p, ''), '\s+', ' ', 'g')), p_en_cok);
$$;

create or replace function public._hatim_il(p text)
returns text language sql immutable set search_path = '' as $$
  select case when p = any (array['Adana','Adıyaman','Afyonkarahisar','Ağrı','Aksaray','Amasya','Ankara','Antalya','Ardahan','Artvin','Aydın','Balıkesir','Bartın','Batman','Bayburt','Bilecik','Bingöl','Bitlis','Bolu','Burdur','Bursa','Çanakkale','Çankırı','Çorum','Denizli','Diyarbakır','Düzce','Edirne','Elazığ','Erzincan','Erzurum','Eskişehir','Gaziantep','Giresun','Gümüşhane','Hakkari','Hatay','Iğdır','Isparta','İstanbul','İzmir','Kahramanmaraş','Karabük','Karaman','Kars','Kastamonu','Kayseri','Kırıkkale','Kırklareli','Kırşehir','Kilis','Kocaeli','Konya','Kütahya','Malatya','Manisa','Mardin','Mersin','Muğla','Muş','Nevşehir','Niğde','Ordu','Osmaniye','Rize','Sakarya','Samsun','Siirt','Sinop','Sivas','Şanlıurfa','Şırnak','Tekirdağ','Tokat','Trabzon','Tunceli','Uşak','Van','Yalova','Yozgat','Zonguldak']) then p end;
$$;

-- Hatmi uygulamanın beklediği biçimde verir; başkalarının kimlikleri gösterilmez.
create or replace function public._hatim_json(p_id text, p_ben uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'id', h.id,
    'ad', h.ad,
    'olusturan', h.olusturan,
    'yonetici', case when h.yonetici = p_ben then h.yonetici_uye else '' end,
    'hedef', h.hedef,
    'hedefAdi', h.hedef_adi,
    'olusturuldu', to_char(h.olusturuldu, 'YYYY-MM-DD'),
    'acik', h.acik,
    'niyet', h.niyet,
    'cuzler', (
      select jsonb_agg(
        case
          when h.acik and c.durum = 'okunuyor' and c.alindi < now() - interval '10 days' then jsonb_build_object('durum', 'bos')
          else jsonb_strip_nulls(jsonb_build_object(
            'durum', c.durum,
            'kim', c.kim,
            'il', c.il,
            'uye', case when c.uye is not null and c.uye = p_ben then c.uye_kod end))
        end order by c.n)
      from public.hatim_cuzleri c where c.hatim_id = h.id)
  ))
  from public.hatimler h where h.id = p_id;
$$;

revoke all on function public._hatim_ad(text, int) from public, anon, authenticated;
revoke all on function public._hatim_il(text) from public, anon, authenticated;
revoke all on function public._hatim_json(text, uuid) from public, anon, authenticated;

-- Uygulamanın çağırdığı fonksiyonlar -----------------------------------------------------------

create or replace function public.hatim_olustur(p_ad text, p_olusturan text, p_uye text, p_hedef date, p_hedef_adi text, p_acik boolean, p_niyet text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_ben uuid := auth.uid();
  v_harf constant text := 'abcdefghijkmnpqrstuvwxyz23456789';
  v_id text;
  v_ad text;
  v_olusturan text;
  v_acik boolean := coalesce(p_acik, false);
begin
  if v_ben is null then raise exception 'oturum-yok'; end if;
  if p_uye is null or p_uye !~ '^[a-z0-9]{16}$' then raise exception 'uye-gecersiz'; end if;
  if (select count(*) from public.hatimler where yonetici = v_ben and created_at > now() - interval '1 day') >= 5 then
    raise exception 'cok-fazla';
  end if;
  if v_acik then
    if p_niyet is null or p_niyet not in ('genel', 'sifa', 'merhum', 'hayirli-is', 'ramazan', 'kandil') then raise exception 'niyet-yok'; end if;
    if (select count(*) from public.hatimler where yonetici = v_ben and acik and tamamlandi is null) >= 2 then raise exception 'cok-fazla'; end if;
    if (select count(*) from public.hatimler where acik and tamamlandi is null) >= 500 then raise exception 'cok-fazla'; end if;
    v_ad := case p_niyet
      when 'sifa' then 'Şifa niyetiyle hatim'
      when 'merhum' then 'Ahirete göçenler için hatim'
      when 'hayirli-is' then 'Hayırlı işler için hatim'
      when 'ramazan' then 'Ramazan hatmi'
      when 'kandil' then 'Kandil hatmi'
      else 'Allah rızası için hatim' end;
    v_olusturan := 'Bir kardeşin';
  else
    v_ad := coalesce(nullif(public._hatim_ad(p_ad, 30), ''), 'Hatim');
    v_olusturan := coalesce(nullif(public._hatim_ad(p_olusturan, 30), ''), 'Ben');
  end if;
  loop
    v_id := '';
    for i in 1..8 loop
      v_id := v_id || substr(v_harf, 1 + floor(random() * length(v_harf))::int, 1);
    end loop;
    exit when not exists (select 1 from public.hatimler where id = v_id);
  end loop;
  insert into public.hatimler (id, ad, olusturan, yonetici, yonetici_uye, hedef, hedef_adi, acik, niyet)
  values (
    v_id, v_ad, v_olusturan, v_ben, p_uye,
    case when v_acik then null else p_hedef end,
    case when v_acik then null else nullif(public._hatim_ad(p_hedef_adi, 40), '') end,
    v_acik,
    case when v_acik then p_niyet end);
  insert into public.hatim_cuzleri (hatim_id, n) select v_id, g from generate_series(1, 30) g;
  return public._hatim_json(v_id, v_ben);
end;
$$;

create or replace function public.hatim_getir(p_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'oturum-yok'; end if;
  return public._hatim_json(p_id, auth.uid());
end;
$$;

create or replace function public.hatim_cuz_al(p_id text, p_n int, p_ad text, p_uye text, p_adina boolean, p_il text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_ben uuid := auth.uid();
  h public.hatimler%rowtype;
  c public.hatim_cuzleri%rowtype;
  v_kim text;
begin
  if v_ben is null then raise exception 'oturum-yok'; end if;
  if p_uye is null or p_uye !~ '^[a-z0-9]{16}$' then raise exception 'uye-gecersiz'; end if;
  if p_n is null or p_n < 1 or p_n > 30 then raise exception 'cuz-yok'; end if;
  select * into h from public.hatimler where id = p_id;
  if not found then raise exception 'hatim-yok'; end if;
  select * into c from public.hatim_cuzleri where hatim_id = p_id and n = p_n for update;
  if not (c.durum = 'bos' or (h.acik and c.durum = 'okunuyor' and c.alindi < now() - interval '10 days')) then
    raise exception 'cuz-dolu';
  end if;
  if h.acik then
    if (select count(*) from public.hatim_cuzleri x join public.hatimler y on y.id = x.hatim_id
        where x.uye = v_ben and x.durum = 'okunuyor' and y.acik and x.alindi > now() - interval '10 days') >= 3 then
      raise exception 'cok-fazla';
    end if;
    update public.hatim_cuzleri
      set durum = 'okunuyor', kim = null, il = public._hatim_il(p_il), uye = v_ben, uye_kod = p_uye, alindi = now(), okundu = null
      where hatim_id = p_id and n = p_n;
  else
    v_kim := public._hatim_ad(p_ad, 30);
    if v_kim = '' then raise exception 'ad-yok'; end if;
    if coalesce(p_adina, false) then
      if h.yonetici is distinct from v_ben then raise exception 'yetki-yok'; end if;
      update public.hatim_cuzleri
        set durum = 'okunuyor', kim = v_kim, il = null, uye = null, uye_kod = null, alindi = now(), okundu = null
        where hatim_id = p_id and n = p_n;
    else
      update public.hatim_cuzleri
        set durum = 'okunuyor', kim = v_kim, il = null, uye = v_ben, uye_kod = p_uye, alindi = now(), okundu = null
        where hatim_id = p_id and n = p_n;
    end if;
  end if;
  update public.hatimler set guncellendi = now() where id = p_id;
  return public._hatim_json(p_id, v_ben);
end;
$$;

create or replace function public.hatim_cuz_okundu(p_id text, p_n int, p_uye text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_ben uuid := auth.uid();
  h public.hatimler%rowtype;
  c public.hatim_cuzleri%rowtype;
  v_yonetici boolean;
begin
  if v_ben is null then raise exception 'oturum-yok'; end if;
  if p_n is null or p_n < 1 or p_n > 30 then raise exception 'cuz-yok'; end if;
  select * into h from public.hatimler where id = p_id;
  if not found then raise exception 'hatim-yok'; end if;
  v_yonetici := not h.acik and h.yonetici is not distinct from v_ben;
  select * into c from public.hatim_cuzleri where hatim_id = p_id and n = p_n for update;
  if c.durum = 'bos' then
    if not v_yonetici then raise exception 'yetki-yok'; end if;
    update public.hatim_cuzleri
      set durum = 'okundu', kim = h.olusturan, uye = v_ben, uye_kod = p_uye, alindi = now(), okundu = now()
      where hatim_id = p_id and n = p_n;
  else
    if c.uye is distinct from v_ben and not v_yonetici then raise exception 'yetki-yok'; end if;
    update public.hatim_cuzleri set durum = 'okundu', okundu = now() where hatim_id = p_id and n = p_n;
  end if;
  update public.hatimler
    set guncellendi = now(),
        tamamlandi = case when (select count(*) from public.hatim_cuzleri where hatim_id = p_id and durum = 'okundu') = 30 then now() else null end
    where id = p_id;
  return public._hatim_json(p_id, v_ben);
end;
$$;

create or replace function public.hatim_cuz_birak(p_id text, p_n int, p_uye text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_ben uuid := auth.uid();
  h public.hatimler%rowtype;
  c public.hatim_cuzleri%rowtype;
  v_yonetici boolean;
begin
  if v_ben is null then raise exception 'oturum-yok'; end if;
  if p_n is null or p_n < 1 or p_n > 30 then raise exception 'cuz-yok'; end if;
  select * into h from public.hatimler where id = p_id;
  if not found then raise exception 'hatim-yok'; end if;
  v_yonetici := not h.acik and h.yonetici is not distinct from v_ben;
  select * into c from public.hatim_cuzleri where hatim_id = p_id and n = p_n for update;
  if c.uye is distinct from v_ben and not v_yonetici then raise exception 'yetki-yok'; end if;
  if c.durum = 'okundu' then
    update public.hatim_cuzleri set durum = 'okunuyor', okundu = null where hatim_id = p_id and n = p_n;
    update public.hatimler set tamamlandi = null where id = p_id;
  else
    update public.hatim_cuzleri
      set durum = 'bos', kim = null, il = null, uye = null, uye_kod = null, alindi = null, okundu = null
      where hatim_id = p_id and n = p_n;
  end if;
  update public.hatimler set guncellendi = now() where id = p_id;
  return public._hatim_json(p_id, v_ben);
end;
$$;

-- Herkese açık, bitmemiş hatimler: tamamlanmaya en yakın olan üstte (en fazla 30).
create or replace function public.acik_hatimler()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_ben uuid := auth.uid();
  v jsonb;
begin
  if v_ben is null then raise exception 'oturum-yok'; end if;
  with s as (
    select h.id, h.ad, h.niyet, h.olusturuldu, h.created_at, coalesce(h.yonetici = v_ben, false) as benim_hatmim,
      count(*) filter (where c.durum = 'okundu') as okundu,
      count(*) filter (where c.durum = 'okunuyor' and c.alindi > now() - interval '10 days') as okunuyor,
      coalesce(bool_or(c.uye = v_ben and c.durum = 'okunuyor'), false) as benim
    from public.hatimler h join public.hatim_cuzleri c on c.hatim_id = h.id
    where h.acik and h.tamamlandi is null
    group by h.id
  ), t as (
    select * from s where (30 - okundu - okunuyor) > 0 or benim or benim_hatmim
    order by (okundu + okunuyor) desc, created_at
    limit 30
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'ad', ad, 'niyet', niyet, 'olusturuldu', to_char(olusturuldu, 'YYYY-MM-DD'),
      'okundu', okundu, 'okunuyor', okunuyor, 'bos', 30 - okundu - okunuyor,
      'benim', benim, 'benimHatmim', benim_hatmim)
      order by (okundu + okunuyor) desc, created_at), '[]'::jsonb)
    into v from t;
  return v;
end;
$$;

-- Hatim arkadaşı: başkasının açık hatminden boştaki bir cüzü verir. Tamamlanmaya en yakın hatim önce
-- gelir; zaten cüz aldığın hatim atlanır. Boş cüz yoksa null.
create or replace function public.acik_cuz_ver(p_uye text, p_il text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_ben uuid := auth.uid();
  v_h text;
  v_n smallint;
begin
  if v_ben is null then raise exception 'oturum-yok'; end if;
  if p_uye is null or p_uye !~ '^[a-z0-9]{16}$' then raise exception 'uye-gecersiz'; end if;
  if (select count(*) from public.hatim_cuzleri x join public.hatimler y on y.id = x.hatim_id
      where x.uye = v_ben and x.durum = 'okunuyor' and y.acik and x.alindi > now() - interval '10 days') >= 3 then
    raise exception 'cok-fazla';
  end if;
  for i in 1..3 loop
    v_h := null;
    select c.hatim_id, c.n into v_h, v_n
    from public.hatim_cuzleri c
    join public.hatimler h on h.id = c.hatim_id
    where h.acik and h.tamamlandi is null and h.yonetici is distinct from v_ben
      and (c.durum = 'bos' or (c.durum = 'okunuyor' and c.alindi < now() - interval '10 days'))
      and not exists (select 1 from public.hatim_cuzleri m where m.hatim_id = h.id and m.uye = v_ben and m.durum = 'okunuyor')
    order by (select count(*) from public.hatim_cuzleri z where z.hatim_id = h.id and z.durum <> 'bos') desc, h.created_at, c.n
    limit 1;
    if v_h is null then return null; end if;
    update public.hatim_cuzleri
      set durum = 'okunuyor', kim = null, il = public._hatim_il(p_il), uye = v_ben, uye_kod = p_uye, alindi = now(), okundu = null
      where hatim_id = v_h and n = v_n
        and (durum = 'bos' or (durum = 'okunuyor' and alindi < now() - interval '10 days'));
    if found then
      update public.hatimler set guncellendi = now() where id = v_h;
      return jsonb_build_object('hatim', public._hatim_json(v_h, v_ben), 'n', v_n);
    end if;
  end loop;
  return null;
end;
$$;

revoke all on function public.hatim_olustur(text, text, text, date, text, boolean, text) from public, anon;
revoke all on function public.hatim_getir(text) from public, anon;
revoke all on function public.hatim_cuz_al(text, int, text, text, boolean, text) from public, anon;
revoke all on function public.hatim_cuz_okundu(text, int, text) from public, anon;
revoke all on function public.hatim_cuz_birak(text, int, text) from public, anon;
revoke all on function public.acik_hatimler() from public, anon;
revoke all on function public.acik_cuz_ver(text, text) from public, anon;
grant execute on function public.hatim_olustur(text, text, text, date, text, boolean, text) to authenticated;
grant execute on function public.hatim_getir(text) to authenticated;
grant execute on function public.hatim_cuz_al(text, int, text, text, boolean, text) to authenticated;
grant execute on function public.hatim_cuz_okundu(text, int, text) to authenticated;
grant execute on function public.hatim_cuz_birak(text, int, text) to authenticated;
grant execute on function public.acik_hatimler() to authenticated;
grant execute on function public.acik_cuz_ver(text, text) to authenticated;
