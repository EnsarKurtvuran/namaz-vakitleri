-- Hesap bağlama: misafir hesaba Google / Apple bağlanabilir.

-- 1. Kurucu üyelik hesaba yazılır (telefon değişince rozet ve Sürüm 2 indirimi kaybolmasın).
--    (Supabase'e 9 Aralık 2026'da uygulandı.)
alter table public.user_settings
  add column if not exists katildi date check (katildi is null or katildi >= date '2026-01-01');

comment on column public.user_settings.katildi is 'Kullanıcının uygulamaya ilk katıldığı gün (Kurucu üye rozeti için).';

-- 2. Hesap silme (Google Play kuralı: hesap açılabilen uygulamada uygulama içinden silinebilmeli).
--    Kullanıcı yalnızca kendi hesabını silebilir; ayarları ve hatim kayıtları da silinir.
--    (Sahibinin onayıyla 9 Aralık 2026'da uygulandı.)
create or replace function public.hesabimi_sil()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'oturum yok';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.hesabimi_sil() from public, anon;
grant execute on function public.hesabimi_sil() to authenticated;

comment on function public.hesabimi_sil() is 'Giriş yapmış kullanıcının kendi hesabını ve ona bağlı bütün verilerini siler.';
