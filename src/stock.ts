/**
 * Ombordagi qoldiqni Firebase Realtime Database'da o'zgartiradi.
 * `products/<id>/stock` maydoni yangilanadi; 0 dan pastga tushmaydi.
 */
export async function adjustStock(id: string, delta: number) {
  const { db } = await import("./firebase");
  const { ref, runTransaction } = await import("firebase/database");
  await runTransaction(ref(db, `products/${id}/stock`), (current) => {
    const value = typeof current === "number" ? current : 0;
    return Math.max(value + delta, 0);
  });
}

/** Savatdagi qoldiqlarni kamaytiradi (xato bo'lsa sotuv baribir saqlanadi) */
export async function takeFromStock(lines: { id: string; qty: number }[]) {
  await Promise.allSettled(lines.map((l) => adjustStock(l.id, -l.qty)));
}
