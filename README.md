# Namuna parranda fermasi — demo

Tuxum fermasi boshqaruv tizimining namunaviy (demo) versiyasi. Barcha ismlar va raqamlar toʻqima.

## Sahifalar
| Manzil | Kim uchun | Demo kirish |
|---|---|---|
| `/` | Egasi — dashboard | — |
| `/admin` | Admin — kirim-chiqim, narx, toʻlovlar, hamkorlar | admin / admin123 |
| `/yigim` | Tuxum yigʻuvchi ishchi | tuxum123 |
| `/yem` | Yem chiqaruvchi ishchi | yem123 |
| `/ombor`, `/hamkorlar`, `/kassa`, `/joja` | Koʻrish sahifalari | — |

## Namunaviy maʼlumot
`demo/seed.js` oxirgi 150 kunlik maʼlumotni **bugungi sanaga nisbatan** yaratadi:
3-sexda ~48 000 tovuq, 1-sexda 30 000 joʻja, 4 optom xaridor, 5 yem yetkazuvchi, ombor, kassa, qarzlar.

Server maʼlumot yoʻq yoki boshqa kunniki boʻlsa, uni avtomatik qaytadan yaratadi — demo har kuni toza.

- **Upstash Redis ulangan boʻlsa** (`KV_REST_API_URL`/`KV_REST_API_TOKEN` yoki `UPSTASH_REDIS_REST_URL`/`_TOKEN`):
  kuniga bir marta barcha `ferma:*` kalitlar oʻchirilib, bugungi maʼlumot yoziladi (`ferma:demo:date`, qulf `ferma:demo:lock`).
  Mehmon kiritgan oʻzgarishlar shu kun oxirigacha hamma uchun koʻrinadi.
- **Redis boʻlmasa** — fayl rejimi (Vercel'da `/tmp`); har bir server nusxasi oʻz maʼlumotini yaratadi.

> Demo bazasiga haqiqiy fermaning Redis'ini **hech qachon** ulamang — u kuniga bir marta tozalanadi.

## Ishga tushirish
```
npm install
npm start          # http://localhost:3000
node demo/seed.js  # maʼlumotni qoʻlda qayta yaratish (data/ ga)
```
