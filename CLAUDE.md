# Vakit — çalışma notları

Bu repo "Vakit" adlı Türkçe İslami mobil uygulamanın kodu (Expo / React Native, iPhone ve Android).

## Önce oku

1. [docs/KARARLAR.md](docs/KARARLAR.md): farklı sohbetlerde alınan bütün kararlar.
2. [docs/plan-agac-temalar-plus.md](docs/plan-agac-temalar-plus.md): Ağacım, temalar ve Plus planı.
3. [README.md](README.md): neler hazır, nasıl denetlenir.

Kararlarla çelişen bir değişiklik yapma; gerekiyorsa önce uygulamanın sahibine sor, sonra `docs/KARARLAR.md` dosyasını güncelle.

## Uygulamanın sahibiyle çalışırken

- Sahibi Türkçe yazıyor ve kod bilmiyor. Türkçe, sade cümlelerle anlat; teknik bir adımı istediğinde ne yapacağını ve nedenini birlikte yaz.
- Şifre, anahtar ya da kişisel bilgi isteme; bunları repoya, uygulamaya ya da sohbete yazdırma. Gizli değerler yalnızca sunucunun ortam değişkenlerine sahibi tarafından girilir.
- Değişiklikleri `main` yerine yeni bir dalda yap ve pull request aç; birleştirmeyi sahibi yapar.

## Göndermeden önce

```bash
npm run typecheck
npm run test:core
npm run test:server   # sunucuya dokunduysan
```

İkisi de hatasız geçmeden gönderme. Ekranları değiştirdiysen web önizlemesiyle bak:

```bash
VAKIT_ONIZLEME=1 npx expo export --platform web
```

## Kod düzeni

- `src/core/`: React'e bağlı olmayan, test edilen kurallar (vakit hesabı, bildirim planı, takip, Ağacım, temalar, hatim, yedek).
- `src/data/`: Kur'an metni, dualar, günlük içerik, iller.
- `src/state/`: uygulama durumu ve telefonda saklanan kayıtlar.
- `src/ui/`: ortak bileşenler ve çizimler.
- `app/`: ekranlar (expo-router).
- `server/`: Vercel sunucusu (vakitler, hatim, davet).
