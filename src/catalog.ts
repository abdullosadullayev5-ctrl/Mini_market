import { useEffect, useMemo, useState } from "react";
import { PRODUCTS, CATEGORIES } from "./data";
import { PRODUCT_IMAGES } from "./productImages";
import type { Product } from "./types";

/** Admin panel Firebase'dagi o'zgarishlari */
export type ProductOverride = {
  price?: number;
  image?: string;
  images?: string[];
  name?: string;
  category?: string;
  unit?: string;
  emoji?: string;
  barcode?: string;
  /** Ombordagi qoldiq */
  stock?: number;
  /** Admin panelda o'chirilgan mahsulot kassada ko'rinmaydi */
  deleted?: boolean;
};

export type SyncState = "connecting" | "ready" | "error";

/**
 * Mahsulotlar ro'yxati: standart ma'lumot + Firebase'dagi narx/rasm.
 * Firebase javob bermasa ham kassa standart narxlar bilan ishlayveradi.
 */
export function useProducts() {
  const [overrides, setOverrides] = useState<Record<string, ProductOverride>>({});
  const [sync, setSync] = useState<SyncState>("connecting");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      try {
        const { db } = await import("./firebase");
        const { ref, onValue } = await import("firebase/database");
        if (cancelled) return;

        unsubscribe = onValue(
          ref(db, "products"),
          (snapshot) => {
            setOverrides((snapshot.val() as Record<string, ProductOverride> | null) ?? {});
            setSync("ready");
            setError("");
          },
          (err) => {
            setSync("error");
            setError((err as Error).message);
          }
        );
      } catch (e) {
        setSync("error");
        setError((e as Error).message);
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const products = useMemo<Product[]>(() => {
    const baseMap = new Map(PRODUCTS.map((p) => [p.id, p]));
    const result: Product[] = PRODUCTS.filter((p) => !overrides[p.id]?.deleted).map((p) => {
      const override = overrides[p.id];
      if (!override) {
        return { ...p, image: PRODUCT_IMAGES[p.id] };
      }
      const price =
        typeof override.price === "number" && override.price > 0 ? override.price : p.price;
      const images = override.images && override.images.length ? override.images : undefined;
      return {
        ...p,
        name: override.name || p.name,
        price,
        category: override.category || p.category,
        unit: override.unit || p.unit,
        emoji: override.emoji || p.emoji,
        barcode: override.barcode || p.barcode,
        stock: typeof override.stock === "number" ? override.stock : p.stock,
        image: (images && images[0]) || override.image || PRODUCT_IMAGES[p.id],
        images,
      };
    });

    // Yangi qo'shilgan mahsulotlar (base ro'yxatda yo'q)
    for (const [id, override] of Object.entries(overrides)) {
      if (baseMap.has(id)) continue;
      if (override.deleted) continue;
      if (!override.name || !(typeof override.price === "number" && override.price > 0)) continue;
      const images = override.images && override.images.length ? override.images : undefined;
      result.push({
        id,
        name: override.name,
        price: override.price,
        category: override.category || CATEGORIES[0],
        emoji: override.emoji || "📦",
        unit: override.unit || "dona",
        barcode: override.barcode || "",
        stock: typeof override.stock === "number" ? override.stock : undefined,
        image: (images && images[0]) || override.image,
        images,
      });
    }
    return result;
  }, [overrides]);

  return { products, overrides, sync, error };
}
