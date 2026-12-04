import type { Product } from "./types";

export const CATEGORIES = [
  "Hammasi",
  "Non mahsulotlari",
  "Sut mahsulotlari",
  "Meva-sabzavot",
  "Go'sht",
  "Oziq-ovqat",
  "Ichimliklar",
  "Gazaklar",
  "Uy-ro'zg'or",
  "Gigiyena",
];

type Row = [id: string, name: string, price: number, category: string, emoji: string, unit: string];

const ROWS: Row[] = [
  // Non mahsulotlari
  ["p01", "Patir non", 4000, "Non mahsulotlari", "🥖", "dona"],
  ["p02", "Oq non (buxanka)", 3000, "Non mahsulotlari", "🍞", "dona"],
  ["p03", "Bulochka", 2500, "Non mahsulotlari", "🥯", "dona"],
  ["p04", "Lavash", 5000, "Non mahsulotlari", "🫓", "dona"],
  ["p05", "Baget", 6000, "Non mahsulotlari", "🥖", "dona"],
  ["p06", "Kruassan", 7000, "Non mahsulotlari", "🥐", "dona"],
  // Sut mahsulotlari
  ["p07", "Sut 1L", 12500, "Sut mahsulotlari", "🥛", "litr"],
  ["p08", "Qatiq 0.5L", 9000, "Sut mahsulotlari", "🍶", "dona"],
  ["p09", "Tuxum (10 dona)", 18000, "Sut mahsulotlari", "🥚", "paket"],
  ["p10", "Pishloq 200g", 24000, "Sut mahsulotlari", "🧀", "dona"],
  ["p11", "Sariyog' 200g", 26000, "Sut mahsulotlari", "🧈", "dona"],
  ["p12", "Tvorog 200g", 15000, "Sut mahsulotlari", "🥣", "dona"],
  ["p13", "Qaymoq 200g", 17000, "Sut mahsulotlari", "🍦", "dona"],
  ["p14", "Yogurt 150g", 13000, "Sut mahsulotlari", "🥛", "dona"],
  ["p15", "Kondensatsiya sut", 18000, "Sut mahsulotlari", "🥫", "dona"],
  ["p16", "Kefir 1L", 14000, "Sut mahsulotlari", "🍶", "litr"],
  // Meva-sabzavot (kg)
  ["p17", "Olma", 15000, "Meva-sabzavot", "🍎", "kg"],
  ["p18", "Banan", 22000, "Meva-sabzavot", "🍌", "kg"],
  ["p19", "Apelsin", 18000, "Meva-sabzavot", "🍊", "kg"],
  ["p20", "Mandarin", 20000, "Meva-sabzavot", "🍊", "kg"],
  ["p21", "Uzum", 25000, "Meva-sabzavot", "🍇", "kg"],
  ["p22", "Limon", 26000, "Meva-sabzavot", "🍋", "kg"],
  ["p23", "Anor", 24000, "Meva-sabzavot", "🍎", "kg"],
  ["p24", "Nok", 19000, "Meva-sabzavot", "🍐", "kg"],
  ["p25", "Shaftoli", 26000, "Meva-sabzavot", "🍑", "kg"],
  ["p26", "Tarvuz", 5000, "Meva-sabzavot", "🍉", "kg"],
  ["p27", "Qovun", 10000, "Meva-sabzavot", "🍈", "kg"],
  ["p28", "Kartoshka", 7000, "Meva-sabzavot", "🥔", "kg"],
  ["p29", "Piyoz", 4000, "Meva-sabzavot", "🧅", "kg"],
  ["p30", "Sabzi", 6000, "Meva-sabzavot", "🥕", "kg"],
  ["p31", "Pomidor", 13000, "Meva-sabzavot", "🍅", "kg"],
  ["p32", "Bodring", 11000, "Meva-sabzavot", "🥒", "kg"],
  ["p33", "Karam", 3500, "Meva-sabzavot", "🥬", "kg"],
  ["p34", "Sarimsoq", 28000, "Meva-sabzavot", "🧄", "kg"],
  ["p35", "Bulg'or qalampir", 18000, "Meva-sabzavot", "🫑", "kg"],
  ["p36", "Ko'kat (ko'k)", 2000, "Meva-sabzavot", "🌿", "bog'lam"],
  // Go'sht
  ["p37", "Tovuq filesi", 38000, "Go'sht", "🍗", "kg"],
  ["p38", "Mol go'shti", 95000, "Go'sht", "🥩", "kg"],
  ["p39", "Kolbasa", 45000, "Go'sht", "🌭", "kg"],
  ["p40", "Sosiska", 32000, "Go'sht", "🌭", "kg"],
  // Oziq-ovqat
  ["p41", "Guruch 1kg", 16000, "Oziq-ovqat", "🍚", "kg"],
  ["p42", "Shakar 1kg", 14000, "Oziq-ovqat", "🧂", "kg"],
  ["p43", "Un 2kg", 19000, "Oziq-ovqat", "🌾", "paket"],
  ["p44", "Makaron 400g", 8500, "Oziq-ovqat", "🍝", "dona"],
  ["p45", "Ko'k choy 100g", 11000, "Oziq-ovqat", "🍵", "dona"],
  ["p46", "O'simlik yog'i 1L", 22000, "Oziq-ovqat", "🫗", "litr"],
  ["p47", "Tuz 1kg", 3000, "Oziq-ovqat", "🧂", "paket"],
  ["p48", "Konserva pomidor", 14000, "Oziq-ovqat", "🥫", "dona"],
  ["p49", "Mayonez 400g", 16000, "Oziq-ovqat", "🥫", "dona"],
  ["p50", "Ketchup 350g", 15000, "Oziq-ovqat", "🍅", "dona"],
  ["p51", "Asal 500g", 45000, "Oziq-ovqat", "🍯", "dona"],
  // Ichimliklar
  ["p52", "Suv 1.5L", 3500, "Ichimliklar", "💧", "dona"],
  ["p53", "Kola 1.5L", 13500, "Ichimliklar", "🥤", "dona"],
  ["p54", "Sharbat 1L", 14000, "Ichimliklar", "🧃", "dona"],
  ["p55", "Kofe 3in1", 6000, "Ichimliklar", "☕", "dona"],
  ["p56", "Gazli suv 1L", 8000, "Ichimliklar", "🫧", "dona"],
  ["p57", "Energetik 0.5L", 15000, "Ichimliklar", "⚡", "dona"],
  // Gazaklar
  ["p58", "Chips 80g", 9500, "Gazaklar", "🥔", "dona"],
  ["p59", "Shokolad", 12000, "Gazaklar", "🍫", "dona"],
  ["p60", "Pechenye", 7000, "Gazaklar", "🍪", "dona"],
  ["p61", "Yong'oq 100g", 15000, "Gazaklar", "🥜", "dona"],
  ["p62", "Konfet 100g", 9000, "Gazaklar", "🍬", "dona"],
  ["p64", "Popkorn", 10000, "Gazaklar", "🍿", "dona"],
  // Uy-ro'zg'or
  ["p65", "Salfetka", 4000, "Uy-ro'zg'or", "🧻", "dona"],
  ["p66", "Idish yuvish 500ml", 17000, "Uy-ro'zg'or", "🧴", "dona"],
  ["p67", "Kir yuvish kukuni 400g", 32000, "Uy-ro'zg'or", "🧼", "dona"],
  ["p68", "Sovun", 5000, "Uy-ro'zg'or", "🧼", "dona"],
  ["p69", "Paket (xalta)", 1000, "Uy-ro'zg'or", "🛍️", "dona"],
  ["p70", "Sham", 5000, "Uy-ro'zg'or", "🕯️", "dona"],
  ["p71", "Batareyka (AA)", 12000, "Uy-ro'zg'or", "🔋", "dona"],
  // Gigiyena
  ["p72", "Tish pastasi", 18000, "Gigiyena", "🪥", "dona"],
  ["p73", "Shampun 400ml", 35000, "Gigiyena", "🧴", "dona"],
  ["p74", "Dezodorant", 28000, "Gigiyena", "🧴", "dona"],
  ["p75", "Hojatxona qog'ozi", 12000, "Gigiyena", "🧻", "dona"],
];

// EAN-13: 12 raqam + tekshiruv raqami — kamera skaneri kodni faqat shu formatda o'qiydi
export const ean13 = (n: number) => {
  const base = `205${String(n).padStart(9, "0")}`;
  const sum = [...base].reduce((s, ch, i) => s + Number(ch) * (i % 2 === 0 ? 1 : 3), 0);
  return `${base}${(10 - (sum % 10)) % 10}`;
};

export const PRODUCTS: Product[] = ROWS.map(([id, name, price, category, emoji, unit], i) => ({
  id,
  name,
  price,
  category,
  emoji,
  unit,
  barcode: ean13(i + 1),
}));
