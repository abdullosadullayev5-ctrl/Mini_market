import { useEffect, useMemo, useState } from "react";
import { PRODUCTS } from "./data";
import { PRODUCT_IMAGES } from "./productImages";
import type { Product } from "./types";

/** Admin panel Firebase'dagi o'zgarishlari */
export type ProductOverride = {
  price?: number;
  image?: string;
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

  const products = useMemo<Product[]>(
    () =>
      PRODUCTS.map((p) => {
        const override = overrides[p.id];
        const price =
          typeof override?.price === "number" && override.price > 0 ? override.price : p.price;
        return { ...p, price, image: override?.image || PRODUCT_IMAGES[p.id] };
      }),
    [overrides]
  );

  return { products, overrides, sync, error };
}
