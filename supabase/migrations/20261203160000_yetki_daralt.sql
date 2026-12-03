-- Güvenlik denetiminin (Supabase Advisors) önerileri:
-- 1. Giriş yapanlar tabloyu boşaltamasın (TRUNCATE RLS'i atlar); yalnızca okuma/ekleme/değiştirme/silme kalsın.
revoke truncate, references, trigger on table public.user_settings from authenticated;

-- 2. Supabase'in "yeni tablolarda RLS'i kendiliğinden aç" fonksiyonu API'den çağrılamasın.
--    (Olay tetikleyicisi olarak çalışmaya devam eder.)
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
