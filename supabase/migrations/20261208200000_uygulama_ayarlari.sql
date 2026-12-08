-- Uygulamanın uzaktan güncellenen ayarları (ör. Diyanet'in her yıl açıkladığı fitre tutarı).
-- Herkes okuyabilir; yalnızca Supabase panelinden (sahibi) değiştirilir.
create table if not exists public.uygulama_ayarlari (
  anahtar text primary key,
  deger jsonb not null,
  guncellendi timestamptz not null default now()
);

alter table public.uygulama_ayarlari enable row level security;

drop policy if exists "herkes okur" on public.uygulama_ayarlari;
create policy "herkes okur" on public.uygulama_ayarlari for select to anon, authenticated using (true);

revoke all on public.uygulama_ayarlari from anon, authenticated;
grant select on public.uygulama_ayarlari to anon, authenticated;

insert into public.uygulama_ayarlari (anahtar, deger)
values ('fitre', '{"yil": 2026, "fitre": 240, "fidye": 240, "kaynak": "Diyanet İşleri Başkanlığı Din İşleri Yüksek Kurulu"}')
on conflict (anahtar) do nothing;
