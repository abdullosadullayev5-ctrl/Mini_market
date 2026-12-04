import { useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { CATEGORIES } from "../data";
import { useProducts } from "../catalog";
import { fmt } from "../format";
import { describeError, saveImage, savePrice } from "./ops";

// Admin panel PIN kodi (kerak bo'lsa shu yerda o'zgartiring)
const PIN = "1234";
const SESSION_KEY = "kassa.admin.ok";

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
  const [notes, setNotes] = useState<Record<string, Note>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const targetRef = useRef("");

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
        <div className="search admin-search">
          <span>⌕</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Mahsulot yoki shtrix-kod…"
          />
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

      <ul className="admin-list">
        {list.map((p) => {
          const note = notes[p.id];
          const draft = drafts[p.id];
          const shown = draft ?? String(p.price);
          const value = Number(shown.replace(/\D/g, ""));
          const changed = Number.isFinite(value) && value > 0 && value !== p.price;
          const busy = note?.kind === "busy";
          return (
            <li key={p.id} className="admin-row">
              <button
                className="admin-thumb"
                onClick={() => pickImage(p.id)}
                title="Rasmni almashtirish"
                aria-label={`${p.name} rasmini almashtirish`}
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
                <div className="admin-row-foot">
                  <button className="admin-img-btn" onClick={() => pickImage(p.id)} disabled={busy}>
                    Rasmni almashtirish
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
    </div>
  );
}
