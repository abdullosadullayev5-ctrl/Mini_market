import { useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { Product } from "../types";
import ImageLightbox from "../components/ImageLightbox";
import ThemeToggle from "../components/ThemeToggle";
import { CATEGORIES, PRODUCTS } from "../data";
import { useProducts } from "../catalog";
import { fmt } from "../format";
import { describeError, saveImage, savePrice, uploadImage, saveFields, deleteProduct } from "./ops";

// Admin panel PIN kodi (kerak bo'lsa shu yerda o'zgartiring)
const PIN = "7007";
const SESSION_KEY = "kassa.admin.ok";
const BASE_IDS = new Set(PRODUCTS.map((p) => p.id));

type Note = { kind: "ok" | "err" | "busy"; text: string };

export default function AdminApp() {
  const { products, sync, error } = useProducts();
  const [authed, setAuthed] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, Note>>({});
  const [zoom, setZoom] = useState<{ src: string; images?: string[]; alt: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const editFileRef = useRef<HTMLInputElement>(null);
  const targetRef = useRef("");

  const [draft, setDraft] = useState<{
    id: string;
    name: string;
    price: string;
    category: string;
    emoji: string;
    unit: string;
    barcode: string;
    images: string[];
    stock: string;
  } | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [editBusy, setEditBusy] = useState(false);
  const [editNote, setEditNote] = useState("");
  const [listNote, setListNote] = useState("");

  const openEdit = (p: Product) => {
    setIsNew(false);
    setDraft({
      id: p.id,
      name: p.name,
      price: String(p.price),
      category: p.category,
      emoji: p.emoji,
      unit: p.unit,
      barcode: p.barcode,
      images: p.images ? [...p.images] : p.image ? [p.image] : [],
      stock: typeof p.stock === "number" ? String(p.stock) : "",
    });
    setEditNote("");
  };
  const openNew = () => {
    setIsNew(true);
    setDraft({
      id: "",
      name: "",
      price: "",
      category: CATEGORIES[1] ?? CATEGORIES[0],
      emoji: "📦",
      unit: "dona",
      barcode: "",
      images: [],
      stock: "",
    });
    setEditNote("");
  };
  const closeEdit = () => {
    setDraft(null);
    setEditNote("");
  };

  const saveEdit = async () => {
    if (!draft) return;
    const price = Number(draft.price.replace(/\D/g, ""));
    if (!draft.name.trim()) {
      setEditNote("Nom bo'sh bo'lmasin.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setEditNote("Narx 0 dan katta bo'lishi kerak.");
      return;
    }
    setEditBusy(true);
    setEditNote("Saqlanmoqda…");
    try {
      const id = isNew ? `p${Date.now()}` : draft.id;
      await saveFields(id, {
        name: draft.name.trim(),
        price,
        category: draft.category,
        emoji: draft.emoji || "📦",
        unit: draft.unit || "dona",
        barcode: draft.barcode.trim(),
        images: draft.images,
        image: draft.images[0] ?? null,
        stock: draft.stock.trim() === "" ? null : Number(draft.stock.replace(/\D/g, "")),
      });
      setEditNote("Saqlandi ✓");
      setTimeout(() => closeEdit(), 500);
    } catch (e) {
      setEditNote(describeError(e));
    } finally {
      setEditBusy(false);
    }
  };

  const onEditFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !draft) return;
    if (draft.images.length >= 5) {
      setEditNote("5 tagacha rasm qo'shish mumkin.");
      return;
    }
    setEditBusy(true);
    setEditNote("Rasm yuklanmoqda…");
    try {
      const url = await uploadImage(draft.id || "new", file);
      setDraft((d) => (d ? { ...d, images: [...d.images, url] } : d));
      setEditNote("Rasm qo'shildi ✓");
    } catch (err) {
      setEditNote(describeError(err));
    } finally {
      setEditBusy(false);
    }
  };
  const removeEditImage = (i: number) =>
    setDraft((d) => (d ? { ...d, images: d.images.filter((_, idx) => idx !== i) } : d));

  const removeProduct = async (p: Product) => {
    if (!confirm(`«${p.name}» o'chirilsinmi? Bu amalni qaytarish qiyin.`)) return;
    setListNote("");
    setNote(p.id, { kind: "busy", text: "O'chirilmoqda…" });
    try {
      await deleteProduct(p.id, BASE_IDS.has(p.id));
      if (draft?.id === p.id) closeEdit();
      setNotes((n) => {
        const next = { ...n };
        delete next[p.id];
        return next;
      });
      setListNote(`«${p.name}» o'chirildi ✓`);
    } catch (e) {
      setNote(p.id, { kind: "err", text: describeError(e) });
    }
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (category === CATEGORIES[0] || p.category === category) &&
        (q === "" || p.name.toLowerCase().includes(q) || p.barcode.includes(q))
    );
  }, [products, query, category]);

  const setNote = (id: string, note: Note) => setNotes((n) => ({ ...n, [id]: note }));
  const clearDraft = (id: string) =>
    setDrafts((d) => {
      const next = { ...d };
      delete next[id];
      return next;
    });

  const login = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === PIN) {
      setAuthed(true);
      setPinError("");
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* sessionStorage yo'q bo'lsa ham ishlaydi */
      }
    } else {
      setPinError("PIN noto'g'ri. Yana urinib ko'ring.");
    }
  };

  const commitPrice = async (id: string, current: number) => {
    const raw = (drafts[id] ?? String(current)).replace(/\D/g, "");
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0) {
      setNote(id, { kind: "err", text: "Narx 0 dan katta bo'lishi kerak." });
      return;
    }
    setNote(id, { kind: "busy", text: "Saqlanmoqda…" });
    try {
      await savePrice(id, value);
      clearDraft(id);
      setNote(id, { kind: "ok", text: "Narx saqlandi ✓" });
    } catch (e) {
      setNote(id, { kind: "err", text: describeError(e) });
    }
  };

  const commitStock = async (p: Product) => {
    const raw = (stockDrafts[p.id] ?? (typeof p.stock === "number" ? String(p.stock) : "")).trim();
    const value = raw === "" ? null : Number(raw.replace(/\D/g, ""));
    setNote(p.id, { kind: "busy", text: "Saqlanmoqda…" });
    try {
      await saveFields(p.id, { stock: value });
      setStockDrafts((d) => {
        const next = { ...d };
        delete next[p.id];
        return next;
      });
      setNote(p.id, {
        kind: "ok",
        text: value === null ? "Qoldiq hisoblanmaydi ✓" : `Qoldiq: ${value} ✓`,
      });
    } catch (e) {
      setNote(p.id, { kind: "err", text: describeError(e) });
    }
  };

  const pickImage = (id: string) => {
    targetRef.current = id;
    if (fileRef.current) {
      fileRef.current.value = "";
      fileRef.current.click();
    }
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const id = targetRef.current;
    e.target.value = "";
    if (!file || !id) return;
    setNote(id, { kind: "busy", text: "Rasm yuklanmoqda…" });
    try {
      const where = await saveImage(id, file);
      setNote(id, {
        kind: "ok",
        text: where === "storage" ? "Rasm yangilandi ✓" : "Rasm bazaga saqlandi ✓",
      });
    } catch (err) {
      setNote(id, { kind: "err", text: describeError(err) });
    }
  };

  if (!authed) {
    return (
      <div className="admin-login">
        <div className="admin-login-card">
          <span className="brand-mark">K</span>
          <h1>Admin panel</h1>
          <p className="muted">Narx va rasmlarni o'zgartirish uchun PIN kodni kiriting.</p>
          <form onSubmit={login}>
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setPinError("");
              }}
              placeholder="PIN kod"
              aria-label="PIN kod"
            />
            {pinError && <p className="admin-msg err">{pinError}</p>}
            <button className="admin-save" type="submit">
              Kirish
            </button>
          </form>
          <ThemeToggle />
          <a className="admin-back" href="#">
            ← Kassaga qaytish
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="admin">
      <header className="admin-head">
        <div>
          <h1>Admin panel</h1>
          <p className="muted">
            Narx va rasmni o'zgartiring — kassada darhol ko'rinadi
          </p>
        </div>
        <div className="admin-head-side">
          <span className={`admin-badge is-${sync === "ready" ? "ok" : sync === "error" ? "err" : "wait"}`}>
            <i />
            {sync === "ready" ? "Ulangan" : sync === "error" ? "Aloqa yo'q" : "Ulanmoqda…"}
          </span>
          <ThemeToggle />
          <a className="admin-back" href="#">
            Kassaga
          </a>
        </div>
      </header>

      {sync === "error" && (
        <div className="admin-notice">
          <strong>Firebase bazasiga ruxsat yo'q</strong>
          <p>
            O'zgarishlar saqlanishi uchun Firebase Console → Realtime Database → Rules
            bo'limida o'qish va yozishga ruxsat bering. Rasm uchun Firebase Console →
            Storage'ni yoqing; yoqilmasa rasm bazaning o'ziga saqlanadi.
          </p>
          {error && <code>{error}</code>}
        </div>
      )}

      <div className="admin-tools">
        <div className="admin-tools-row" style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div className="search admin-search" style={{ flex: 1 }}>
            <span>⌕</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mahsulot yoki shtrix-kod…"
            />
          </div>
          <button className="admin-save" onClick={openNew} style={{ height: 42, padding: "0 16px", whiteSpace: "nowrap" }}>
            + Yangi mahsulot
          </button>
        </div>
        <div className="categories admin-cats">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={category === c ? "is-active" : ""}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onFile}
        hidden
      />

      {listNote && <p className="admin-msg ok" style={{ marginBottom: 8 }}>{listNote}</p>}
      <ul className="admin-list">
        {list.map((p) => {
          const note = notes[p.id];
          const draft = drafts[p.id];
          const sDraft = stockDrafts[p.id];
          const stockShown = sDraft ?? (typeof p.stock === "number" ? String(p.stock) : "");
          const stockChanged = sDraft !== undefined && sDraft !== (typeof p.stock === "number" ? String(p.stock) : "");
          const shown = draft ?? String(p.price);
          const value = Number(shown.replace(/\D/g, ""));
          const changed = Number.isFinite(value) && value > 0 && value !== p.price;
          const busy = note?.kind === "busy";
          return (
            <li key={p.id} className="admin-row">
              <button
                className="admin-thumb"
                onClick={() => (p.image ? setZoom({ src: p.image, images: p.images, alt: p.name }) : pickImage(p.id))}
                title={p.image ? "Rasmni kattalashtirish" : "Rasmni almashtirish"}
                aria-label={`${p.name} rasmini ${p.image ? "kattalashtirish" : "almashtirish"}`}
                style={p.image ? { cursor: "zoom-in" } : undefined}
              >
                {p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <span>{p.emoji}</span>}
                <span className="admin-thumb-ico">📷</span>
              </button>

              <div className="admin-fields">
                <div>
                  <p className="admin-name">{p.name}</p>
                  <p className="admin-sub">
                    {p.category} · {p.unit} · {p.barcode}
                  </p>
                </div>
                <div className="admin-price-row">
                  <input
                    value={shown}
                    onChange={(e) =>
                      setDrafts((d) => ({ ...d, [p.id]: e.target.value.replace(/\D/g, "") }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitPrice(p.id, p.price);
                    }}
                    inputMode="numeric"
                    aria-label={`${p.name} narxi`}
                  />
                  <span className="admin-cur">so'm</span>
                  <button
                    className="admin-save"
                    onClick={() => commitPrice(p.id, p.price)}
                    disabled={busy || (!changed && !draft)}
                  >
                    Saqlash
                  </button>
                </div>

                <div className="admin-price-row admin-stock-row">
                  <span className="admin-stock-label">Nechta bor</span>
                  <input
                    value={stockShown}
                    onChange={(e) =>
                      setStockDrafts((d) => ({ ...d, [p.id]: e.target.value.replace(/\D/g, "") }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitStock(p);
                    }}
                    inputMode="numeric"
                    placeholder="cheksiz"
                    aria-label={`${p.name} qoldig'i`}
                  />
                  <span className="admin-cur">{p.unit}</span>
                  <button
                    className="admin-save"
                    onClick={() => commitStock(p)}
                    disabled={busy || !stockChanged}
                  >
                    Saqlash
                  </button>
                  <span className={`admin-old${typeof p.stock === "number" && p.stock <= 5 ? " is-out" : ""}`}>
                    {typeof p.stock === "number"
                      ? p.stock > 0
                        ? `qoldi: ${p.stock}`
                        : "tugadi"
                      : "hisoblanmaydi"}
                  </span>
                </div>
                <div className="admin-row-foot">
                  <button className="admin-img-btn" onClick={() => pickImage(p.id)} disabled={busy}>
                    Rasmni almashtirish
                  </button>
                  <button className="admin-img-btn" onClick={() => openEdit(p)} disabled={busy}>
                    ✎ Tahrirlash
                  </button>
                  <button className="admin-del-btn" onClick={() => removeProduct(p)} disabled={busy}>
                    🗑 O'chirish
                  </button>
                  <span className="admin-old">hozir: {fmt(p.price)} so'm</span>
                </div>
                {note && <p className={`admin-msg ${note.kind}`}>{note.text}</p>}
              </div>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p className="empty-note">Mahsulot topilmadi.</p>}
      {zoom && <ImageLightbox images={zoom.images && zoom.images.length ? zoom.images : [zoom.src]} alt={zoom.alt} onClose={() => setZoom(null)} />}

      {draft && (
        <div className="modal-backdrop" onClick={closeEdit}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
            <div className="modal-head">
              <div>
                <p className="eyebrow">{isNew ? "Yangi mahsulot" : "Tahrirlash"}</p>
                <h2 style={{ fontSize: 20 }}>{isNew ? "Qo'shish" : draft.name}</h2>
              </div>
              <button className="icon-btn" onClick={closeEdit} aria-label="Yopish">
                ×
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <label style={{ fontSize: 12, color: "var(--muted)" }}>Nom</label>
              <input
                value={draft.name}
                onChange={(e) => setDraft((d) => (d ? { ...d, name: e.target.value } : d))}
                placeholder="Mahsulot nomi"
                style={{ background: "var(--bg-2)", border: "1px solid var(--line)", borderRadius: 12, padding: "11px 12px", color: "var(--text)", fontSize: 14 }}
              />

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 12, color: "var(--muted)" }}>Narx (so'm)</label>
                  <input
                    value={draft.price}
                    onChange={(e) => setDraft((d) => (d ? { ...d, price: e.target.value.replace(/\D/g, "") } : d))}
                    inputMode="numeric"
                    placeholder="0"
                    style={{ background: "var(--bg-2)", border: "1px solid var(--line)", borderRadius: 12, padding: "11px 12px", color: "var(--text)", fontSize: 14 }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 12, color: "var(--muted)" }}>Birlik</label>
                  <input
                    value={draft.unit}
                    onChange={(e) => setDraft((d) => (d ? { ...d, unit: e.target.value } : d))}
                    placeholder="dona"
                    style={{ background: "var(--bg-2)", border: "1px solid var(--line)", borderRadius: 12, padding: "11px 12px", color: "var(--text)", fontSize: 14 }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 12, color: "var(--muted)" }}>Kategoriya</label>
                  <select
                    value={draft.category}
                    onChange={(e) => setDraft((d) => (d ? { ...d, category: e.target.value } : d))}
                    style={{ background: "var(--bg-2)", border: "1px solid var(--line)", borderRadius: 12, padding: "11px 12px", color: "var(--text)", fontSize: 14 }}
                  >
                    {CATEGORIES.filter((c) => c !== "Hammasi").map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 12, color: "var(--muted)" }}>Emoji</label>
                  <input
                    value={draft.emoji}
                    onChange={(e) => setDraft((d) => (d ? { ...d, emoji: e.target.value } : d))}
                    placeholder="📦"
                    style={{ background: "var(--bg-2)", border: "1px solid var(--line)", borderRadius: 12, padding: "11px 12px", color: "var(--text)", fontSize: 14 }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontSize: 12, color: "var(--muted)" }}>Shtrix-kod</label>
                <input
                  value={draft.barcode}
                  onChange={(e) => setDraft((d) => (d ? { ...d, barcode: e.target.value } : d))}
                  placeholder="205..."
                  style={{ background: "var(--bg-2)", border: "1px solid var(--line)", borderRadius: 12, padding: "11px 12px", color: "var(--text)", fontSize: 14, fontFamily: "ui-monospace, monospace" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontSize: 12, color: "var(--muted)" }}>Nechta bor (qoldiq)</label>
                <input
                  value={draft.stock}
                  onChange={(e) => setDraft((d) => (d ? { ...d, stock: e.target.value.replace(/\D/g, "") } : d))}
                  inputMode="numeric"
                  placeholder="Bo'sh qoldirsangiz — soni hisoblanmaydi"
                  style={{ background: "var(--bg-2)", border: "1px solid var(--line)", borderRadius: 12, padding: "11px 12px", color: "var(--text)", fontSize: 14 }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label style={{ fontSize: 12, color: "var(--muted)" }}>Rasmlar (5 tagacha)</label>
                  <button
                    className="admin-img-btn"
                    onClick={() => editFileRef.current?.click()}
                    disabled={editBusy || draft.images.length >= 5}
                  >
                    + Rasm qo'shish
                  </button>
                </div>
                <input ref={editFileRef} type="file" accept="image/*" capture="environment" onChange={onEditFile} hidden />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
                  {Array.from({ length: 5 }).map((_, i) => {
                    const src = draft.images[i];
                    return (
                      <div
                        key={i}
                        style={{
                          aspectRatio: "1 / 1",
                          borderRadius: 12,
                          background: "#fff",
                          border: "1px solid var(--line)",
                          overflow: "hidden",
                          display: "grid",
                          placeItems: "center",
                          position: "relative",
                          cursor: src ? "zoom-in" : "default",
                        }}
                        onClick={() => {
                          if (src) setZoom({ src, images: draft.images, alt: draft.name });
                        }}
                      >
                        {src ? (
                          <>
                            <img src={src} alt={draft.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeEditImage(i);
                              }}
                              style={{
                                position: "absolute",
                                top: 4,
                                right: 4,
                                width: 20,
                                height: 20,
                                borderRadius: "50%",
                                background: "rgba(0,0,0,0.6)",
                                color: "#fff",
                                fontSize: 12,
                                lineHeight: 1,
                                border: "none",
                              }}
                              aria-label="Rasmni o'chirish"
                            >
                              ×
                            </button>
                          </>
                        ) : (
                          <span style={{ color: "#999", fontSize: 22 }}>+</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {editNote && (
                <p className={`admin-msg ${editNote.includes("✓") ? "ok" : editNote.includes("…") ? "busy" : "err"}`}>{editNote}</p>
              )}

              <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                <button className="admin-save" onClick={saveEdit} disabled={editBusy} style={{ flex: 1 }}>
                  {editBusy ? "Saqlanmoqda…" : "Saqlash"}
                </button>
                <button className="ghost-btn" onClick={closeEdit} disabled={editBusy}>
                  Bekor qilish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
