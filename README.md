# Mini Market — Kassa (POS)

Mini-market uchun kassa terminali: shtrix-kod skaneri (kamera yoki hardware skaner), savat,
naqd/karta to'lov, chek chiqarish va Firebase orqali boshqariladigan narx/rasmlar.

## Ishga tushirish

```bash
bun install
bun run dev      # http://127.0.0.1:5174
bun run build    # tsc -b && vite build
```

## Admin panel

- Manzil: `/#admin` (yoki kassa sarlavhasidagi **⚙ Admin** tugmasi)
- PIN: `1234` — `src/admin/AdminApp.tsx` ichida o'zgartiriladi
- Narx va rasm o'zgarishlari Firebase Realtime Database'ga yoziladi va kassada darhol ko'rinadi.
  Rasm avval Firebase Storage'ga yuklanadi; Storage sozlanmagan bo'lsa bazaning o'ziga saqlanadi.
- `src/firebase.ts` — Firebase loyihasi sozlamalari.

## Tuzilma

| Fayl | Vazifasi |
| --- | --- |
| `src/App.tsx` | Kassa ekrani + `#admin` marshruti |
| `src/data.ts` | 74 mahsulot, kategoriyalar, EAN-13 kodlar |
| `src/catalog.ts` | Standart ma'lumot + Firebase narx/rasm |
| `src/admin/` | Admin panel va saqlash amallari |
| `public/products/` | Mahsulot rasmlari |
