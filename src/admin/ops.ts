import type { ProductOverride } from "../catalog";

async function writeFields(id: string, data: Partial<ProductOverride>) {
  const { db } = await import("../firebase");
  const { ref, update } = await import("firebase/database");
  await update(ref(db, `products/${id}`), { ...data, updatedAt: Date.now() });
}

/** Narxni Firebase Realtime Database'ga yozadi */
export async function savePrice(id: string, price: number) {
  await writeFields(id, { price });
}

/** Ixtiyoriy maydonlarni Firebase'ga yozadi */
export async function saveFields(id: string, data: Record<string, unknown>) {
  await writeFields(id, data as Partial<ProductOverride>);
}

/**
 * Mahsulotni o'chiradi.
 * Yangi qo'shilgan mahsulot bazadan butunlay o'chadi; standart katalogdagi
 * mahsulot esa `deleted` belgisi bilan yashiriladi (ma'lumoti yo'qolmaydi).
 */
export async function deleteProduct(id: string, isBase: boolean) {
  const { db } = await import("../firebase");
  const { ref, remove, update } = await import("firebase/database");
  if (isBase) {
    await update(ref(db, `products/${id}`), { deleted: true, updatedAt: Date.now() });
    return;
  }
  await remove(ref(db, `products/${id}`));
}

/** Telefonda olingan katta rasmni kassa uchun ixcham JPEG qiladi */
async function compress(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();

    const maxEdge = 760;
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Rasmni tayyorlab bo'lmadi");
    // Boshqa packshotlar kabi oq fon
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Rasmni siqib bo'lmadi"))),
        "image/jpeg",
        0.82
      )
    );
    return { dataUrl, blob };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Firebase Storage'ga yuklaydi; xizmat sozlanmagan bo'lsa xato beradi */
async function uploadToStorage(id: string, blob: Blob) {
  const { storage } = await import("../firebase");
  const { ref, uploadBytes, getDownloadURL } = await import("firebase/storage");
  const path = `products/${id}-${Date.now()}.jpg`;
  const snapshot = await Promise.race([
    uploadBytes(ref(storage, path), blob, { contentType: "image/jpeg" }),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Storage javob bermadi")), 25000)
    ),
  ]);
  return getDownloadURL(snapshot.ref);
}

/**
 * Rasmni tayyorlab, Storage (yoki fallback sifatida data URL) manzilini qaytaradi.
 * Bitta rasm fayli uchun ishlatiladi (5 tagacha).
 */
export async function uploadImage(id: string, file: File): Promise<string> {
  const { dataUrl, blob } = await compress(file);
  try {
    return await uploadToStorage(id, blob);
  } catch {
    return dataUrl;
  }
}

/** Bir nechta rasm manzillarini Firebase'ga yozadi (image = birinchi rasm) */
export async function saveImages(id: string, images: string[]) {
  await writeFields(id, { images, image: images[0] ?? null });
}

/** Orqaga moslik: bitta rasmni saqlaydi */
export async function saveImage(id: string, file: File) {
  const url = await uploadImage(id, file);
  await writeFields(id, { image: url, images: [url] });
  return "storage" as const;
}

export function describeError(e: unknown) {
  const err = e as { code?: string | number; message?: string };
  const code = String(err?.code ?? "");
  const message = String(err?.message ?? e ?? "");

  if (
    code.includes("PERMISSION_DENIED") ||
    message.includes("PERMISSION_DENIED") ||
    code.includes("unauthorized")
  ) {
    return "Firebase ruxsat bermadi. Firebase Console → Realtime Database → Rules bo'limida yozishga ruxsat bering.";
  }
  if (message.includes("network") || message.includes("vaqt") || message.includes("javob bermadi")) {
    return "Internet yoki Firebase bilan aloqa yo'q. Qayta urinib ko'ring.";
  }
  return message || "Noma'lum xatolik. Qayta urinib ko'ring.";
}
