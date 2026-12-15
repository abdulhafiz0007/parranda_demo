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
Redis ulanmaydi (fayl rejimi); Vercel'da fayllar `/tmp` ga yoziladi.

## Ishga tushirish
```
npm install
npm start          # http://localhost:3000
node demo/seed.js  # maʼlumotni qoʻlda qayta yaratish (data/ ga)
```
