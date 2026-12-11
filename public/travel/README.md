# Travel photos

Fotoğraflar `/travel` sayfasındaki ülke galerilerinde görünür.

## Fotoğraf eklemek

1. İlgili ülke klasörüne at: `public/travel/<ülke>/` (ör. `public/travel/japan/`)
   - `.jpg` `.jpeg` `.png` `.webp` `.avif`, isimler serbest
   - Önerilen genişlik 1600–2000 px (site kendisi küçültür)
2. Proje klasöründe çalıştır:

   ```
   npm run sync:photos
   ```

   Betik klasörleri tarar ve `lib/travel.ts` içindeki `photos` listelerini kendisi yazar.
3. Commit + push: Vercel siteyi birkaç dakikada günceller.

Galerideki ilk fotoğraf büyük kutuda görünür (dosya adına göre sıralanır: en iyisini
`01-...jpg` gibi adlandırırsan başa gelir). Fotoğrafı olmayan ülkede "Fotoğraflar yakında"
pasaport damgası görünür.

## Yeni ülke

`lib/travel.ts` içine ülkeyi ekle (iso = ISO 3166-1 numeric), `lib/travelGeo.ts` içine
havalimanı kodu ve koordinatını ekle, sonra `public/travel/<slug>/` klasörünü aç.

## Notlar

Her ülkenin EN / TR / DE notları `lib/travel.ts` içinde.
