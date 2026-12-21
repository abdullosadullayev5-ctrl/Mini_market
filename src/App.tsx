import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES } from "./data";
import { useProducts } from "./catalog";
import AdminApp from "./admin/AdminApp";
import type { CartLine, PaymentMethod, Product, Sale } from "./types";
import { money } from "./format";
import ProductCard from "./components/ProductCard";
import CartPanel from "./components/CartPanel";
import PaymentModal from "./components/PaymentModal";
import ReceiptModal from "./components/ReceiptModal";
import { takeFromStock } from "./stock";
import Snowfall from "./components/Snowfall";
import ThemeToggle from "./components/ThemeToggle";

const ScannerModal = lazy(() => import("./components/ScannerModal"));

function Cashier() {
  const { products: catalog } = useProducts();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [payOpen, setPayOpen] = useState(false);
  const [receipt, setReceipt] = useState<Sale | null>(null);
  const [now, setNow] = useState(new Date());
  const [todayTotal, setTodayTotal] = useState(0);
  const [salesCount, setSalesCount] = useState(0);
  const [code, setCode] = useState("");
  const [scan, setScan] = useState<{ ok: boolean; product?: Product; text?: string } | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [toast, setToast] = useState("");
  const scanRef = useRef<HTMLInputElement>(null);

  // Qoldiq haqidagi ogohlantirish 4 soniyadan keyin o'chadi
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    scanRef.current?.focus();
  }, []);

  // Kassa apparati: skaner istalgan joyda raqam yuborsa ham kod o'qiladi
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const typingInField =
        !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
      if (typingInField || payOpen || receipt || cameraOpen || e.ctrlKey || e.altKey || e.metaKey)
        return;
      if (/^[0-9]$/.test(e.key)) {
        setCode((v) => v + e.key);
        scanRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [payOpen, receipt, cameraOpen]);

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter(
      (p) =>
        (category === CATEGORIES[0] || p.category === category) &&
        (q === "" || p.name.toLowerCase().includes(q))
    );
  }, [catalog, query, category]);

  const total = cart.reduce((s, l) => s + l.product.price * l.qty, 0);
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const qtyOf = (id: string) => cart.find((l) => l.product.id === id)?.qty ?? 0;

  const stockOf = (id: string) => catalog.find((p) => p.id === id)?.stock;

  const stockWarning = (name: string, stock: number, unit: string) =>
    stock <= 0
      ? `«${name}» tugadi — qoldiq yo'q.`
      : `«${name}» qoldi ${stock} ${unit}. Ko'proq qo'shib bo'lmaydi.`;

  // Qoldiq bor bo'lsa savatga qo'shadi; tugagan bo'lsa ogohlantiradi
  const addProduct = (product: Product): boolean => {
    const stock = stockOf(product.id);
    if (typeof stock === "number" && qtyOf(product.id) + 1 > stock) {
      setToast(stockWarning(product.name, stock, product.unit));
      return false;
    }
    setCart((prev) => {
      const found = prev.find((l) => l.product.id === product.id);
      if (found) {
        return prev.map((l) => (l.product.id === product.id ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { product, qty: 1 }];
    });
    return true;
  };

  const setQty = (id: string, qty: number) => {
    const stock = stockOf(id);
    let next = qty;
    if (next > 0 && typeof stock === "number" && next > stock) {
      next = stock;
      const line = cart.find((l) => l.product.id === id);
      setToast(stockWarning(line?.product.name ?? "Mahsulot", stock, line?.product.unit ?? "dona"));
    }
    setCart((prev) =>
      next <= 0
        ? prev.filter((l) => l.product.id !== id)
        : prev.map((l) => (l.product.id === id ? { ...l, qty: next } : l))
    );
  };

  // Shtrix-kodni bazadan izlash: topilsa savatga qo'shadi va natija panelini ko'rsatadi
  const lookup = (raw: string) => {
    const value = raw.trim();
    if (!value) return false;
    const found = catalog.find(
      (p) => p.barcode === value || p.id.toLowerCase() === value.toLowerCase()
    );
    if (found) {
      const added = addProduct(found);
      setScan(added ? { ok: true, product: found } : null);
      return added;
    }
    setScan({ ok: false, text: value });
    return false;
  };

  const handleScan = () => {
    lookup(code);
    setCode("");
    scanRef.current?.focus();
  };

  // Skaner Enter yubormasa ham 13 xonali kod o'qilishi bilan mahsulot topiladi
  useEffect(() => {
    if (!/^\d{13}$/.test(code.trim())) return;
    const t = setTimeout(handleScan, 80);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const completeSale = (cash: number, method: PaymentMethod) => {
    const sale: Sale = {
      id: String(Date.now()).slice(-6),
      at: new Date(),
      lines: cart.map((l) => ({
        name: l.product.name,
        price: l.product.price,
        qty: l.qty,
        unit: l.product.unit,
      })),
      total,
      cash,
      change: Math.max(cash - total, 0),
      method,
    };
    // Qoldiq hisoblanadigan mahsulotlardan sotilgan soni ayiriladi
    void takeFromStock(
      cart
        .filter((l) => typeof l.product.stock === "number")
        .map((l) => ({ id: l.product.id, qty: l.qty }))
    );
    setReceipt(sale);
    setTodayTotal((v) => v + total);
    setSalesCount((v) => v + 1);
    setCart([]);
    setPayOpen(false);
    scanRef.current?.focus();
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">K</span>
          <div>
            <h1>
              KASSA <span>Mini Market</span>
            </h1>
            <p className="muted">Premium savdo terminali</p>
          </div>
        </div>

        <div className="top-stats">
          <div>
            <span>Bugungi savdo</span>
            <strong>{money(todayTotal)}</strong>
          </div>
          <div>
            <span>Cheklar</span>
            <strong>{salesCount}</strong>
          </div>
          <div className="clock">
            <strong>
              {now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
            </strong>
            <span>
              {now.toLocaleDateString("ru-RU", { day: "2-digit", month: "long" })}
            </span>
          </div>
          <ThemeToggle />
          <a className="admin-link" href="#admin" title="Admin panel">
            ⚙ <span>Admin</span>
          </a>
        </div>
      </header>

      <main className="layout">
        <section className="catalog">
          {toast && (
            <div className="stock-toast" role="status">
              <span aria-hidden>⚠</span>
              {toast}
            </div>
          )}
          <div className="scan-box">
            <span className="scan-beam" aria-hidden />
            <div className="scan-field">
              <label htmlFor="scan">Kassa skaneri · kodni o'zi o'qiydi</label>
              <input
                id="scan"
                ref={scanRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleScan();
                  if (e.key === "Escape") setCode("");
                }}
                inputMode="numeric"
                autoComplete="off"
                placeholder="Shtrix-kodni o'qing — narxi avtomatik chiqadi…"
              />
            </div>
            <button className="scan-btn" onClick={handleScan}>
              O'qish
            </button>
            <button
              className="scan-cam-btn"
              onClick={() => setCameraOpen(true)}
              title="Kamera bilan shtrix-kodni o'qish"
            >
              <span aria-hidden>▣</span> Kamera
            </button>
            {scan && (
              <div className={`scan-result${scan.ok ? " is-ok" : " is-err"}`}>
                {scan.ok && scan.product ? (
                  <>
                    <span className="scan-result-photo">
                      <img src={scan.product.image} alt={scan.product.name} />
                    </span>
                    <div className="scan-result-body">
                      <small className="scan-result-label">Chekka qo'shildi</small>
                      <strong>{scan.product.name}</strong>
                      <div className="scan-result-price">
                        {money(scan.product.price)}
                        <span> / {scan.product.unit}</span>
                      </div>
                      <small className="scan-result-code">
                        {scan.product.barcode} · chekda {qtyOf(scan.product.id)} {scan.product.unit}
                      </small>
                    </div>
                    <button
                      className="scan-result-close"
                      onClick={() => {
                        setScan(null);
                        scanRef.current?.focus();
                      }}
                      aria-label="Yopish"
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <>
                    <span className="scan-result-photo is-err">✕</span>
                    <div className="scan-result-body">
                      <small className="scan-result-label">Bazada yo'q</small>
                      <strong>Mahsulot topilmadi</strong>
                      <small className="scan-result-code">
                        {scan.text} kodi bilan mahsulot ro'yxatda yo'q
                      </small>
                    </div>
                    <button
                      className="scan-result-close"
                      onClick={() => {
                        setScan(null);
                        scanRef.current?.focus();
                      }}
                      aria-label="Yopish"
                    >
                      ×
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="catalog-tools">
            <div className="search">
              <span>⌕</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Mahsulot qidirish…"
              />
            </div>
            <div className="categories">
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

          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} qty={qtyOf(p.id)} onAdd={addProduct} />
            ))}
            {products.length === 0 && <p className="empty-note">Mahsulot topilmadi.</p>}
          </div>
        </section>

        <CartPanel
          lines={cart}
          total={total}
          count={count}
          onInc={(id) => setQty(id, qtyOf(id) + 1)}
          onDec={(id) => setQty(id, qtyOf(id) - 1)}
          onRemove={(id) => setQty(id, 0)}
          onClear={() => setCart([])}
          onPay={() => setPayOpen(true)}
        />
      </main>

      {payOpen && (
        <PaymentModal
          total={total}
          onClose={() => {
            setPayOpen(false);
            scanRef.current?.focus();
          }}
          onConfirm={completeSale}
        />
      )}
      {receipt && <ReceiptModal sale={receipt} onClose={() => setReceipt(null)} />}
      {cameraOpen && (
        <Suspense fallback={null}>
          <ScannerModal
            onDetect={lookup}
            onClose={() => {
              setCameraOpen(false);
              scanRef.current?.focus();
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

function useHashRoute() {
  const [route, setRoute] = useState(() => window.location.hash);
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return route;
}

export default function App() {
  const route = useHashRoute();
  return (
    <>
      <Snowfall />
      {route.startsWith("#admin") ? <AdminApp /> : <Cashier />}
    </>
  );
}
