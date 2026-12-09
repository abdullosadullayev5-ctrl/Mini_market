export type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  emoji: string;
  unit: string;
  barcode: string;
  /** Firebase'dagi rasm yoki standart packshot manzili */
  image?: string;
  /** Mahsulot rasmlari (5 tagacha) */
  images?: string[];
  /** Ombordagi qoldiq. Belgilanmasa — soni hisoblanmaydi (cheksiz) */
  stock?: number;
};

export type CartLine = {
  product: Product;
  qty: number;
};

export type PaymentMethod = "naqd" | "karta";

export type Sale = {
  id: string;
  at: Date;
  lines: { name: string; price: number; qty: number; unit: string }[];
  total: number;
  cash: number;
  change: number;
  method: PaymentMethod;
};
