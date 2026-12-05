-- Vakit: kullanıcı ayarları
-- Kullanıcı hesap açmaz; uygulama Supabase'e "misafir" (anonymous) olarak girer.
-- Her misafirin kendi kimliği (auth.uid()) olur ve yalnızca kendi satırını görür.

create table if not exists public.user_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,

  -- Seçilen yer (GPS koordinatı saklanmaz)
  il text check (il is null or char_length(il) between 1 and 60),
  ilce text check (ilce is null or char_length(ilce) between 1 and 60),
  diyanet_ilce_id integer check (diyanet_ilce_id is null or diyanet_ilce_id > 0),

  -- Vakit bildirimi açık mı (her vakit ayrı)
  imsak_acik  boolean not null default true,
  gunes_acik  boolean not null default false,
  ogle_acik   boolean not null default true,
  ikindi_acik boolean not null default true,
  aksam_acik  boolean not null default true,
  yatsi_acik  boolean not null default true,

  -- Bildirim sesi (her vakit ayrı): ezan, kisa (kısa uyarı) ya da sessiz
  imsak_ses  text not null default 'kisa'   check (imsak_ses  in ('ezan', 'kisa', 'sessiz')),
  gunes_ses  text not null default 'sessiz' check (gunes_ses  in ('ezan', 'kisa', 'sessiz')),
  ogle_ses   text not null default 'ezan'   check (ogle_ses   in ('ezan', 'kisa', 'sessiz')),
  ikindi_ses text not null default 'ezan'   check (ikindi_ses in ('ezan', 'kisa', 'sessiz')),
  aksam_ses  text not null default 'ezan'   check (aksam_ses  in ('ezan', 'kisa', 'sessiz')),
  yatsi_ses  text not null default 'ezan'   check (yatsi_ses  in ('ezan', 'kisa', 'sessiz')),

  -- Vakitten kaç dakika önce hatırlatılsın (0 = kapalı)
  once_hatirlat_dk smallint not null default 0 check (once_hatirlat_dk between 0 and 120),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.user_settings is 'Vakit uygulaması: her misafir kullanıcının il/ilçe ve ezan bildirimi ayarları. Satır sahibi user_id.';

-- updated_at kendiliğinden güncellensin
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists user_settings_updated_at on public.user_settings;
create trigger user_settings_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

-- Güvenlik: Row Level Security açık; herkes yalnızca kendi satırına erişir.
alter table public.user_settings enable row level security;

-- Giriş yapmamış istekler (anon rolü) tabloya hiç erişemez.
revoke all on table public.user_settings from anon;
-- Misafir girişi yapan kullanıcılar "authenticated" rolünü kullanır.
grant select, insert, update, delete on table public.user_settings to authenticated;

drop policy if exists "Kendi ayarlarini gorur" on public.user_settings;
create policy "Kendi ayarlarini gorur" on public.user_settings
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Kendi ayarlarini ekler" on public.user_settings;
create policy "Kendi ayarlarini ekler" on public.user_settings
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Kendi ayarlarini degistirir" on public.user_settings;
create policy "Kendi ayarlarini degistirir" on public.user_settings
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Kendi ayarlarini siler" on public.user_settings;
create policy "Kendi ayarlarini siler" on public.user_settings
  for delete to authenticated
  using ((select auth.uid()) = user_id);
