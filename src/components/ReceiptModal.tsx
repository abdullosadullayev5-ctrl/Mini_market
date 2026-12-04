import { useEffect, useRef } from "react";
import type { Sale } from "../types";
import { fmt } from "../format";

type Props = {
  sale: Sale;
  onClose: () => void;
};

function Barcode({ value }: { value: string }) {
  const digits = value.replace(/\D/g, "").split("").map(Number);
  const fill = digits.length ? digits : [1, 2, 3, 4, 5, 6, 7, 8];
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const d of fill) {
    const w = 1 + (d % 3);
    bars.push({ x, w });
    x += w + 1 + (d % 2);
  }
  const width = Math.max(x, 1);
  return (
    <svg className="receipt-barcode" viewBox={`0 0 ${width} 32`} preserveAspectRatio="none" aria-hidden>
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={32} fill="#1b1a17" />
      ))}
    </svg>
  );
}

export default function ReceiptModal({ sale, onClose }: Props) {
  const printed = useRef(false);

  useEffect(() => {
    if (printed.current) return;
    printed.current = true;
    const t = setTimeout(() => window.print(), 500);
    return () => clearTimeout(t);
  }, []);

  const date = sale.at.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const vat = sale.total * 0.12;
  const count = sale.lines.reduce((s, l) => s + l.qty, 0);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal receipt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="receipt-paper print-area">
          <div className="receipt-notch" />

          <div className="receipt-head">
            <div className="receipt-logo">K</div>
            <h3>MINI MARKET</h3>
            <p className="receipt-tag">PREMIUM SAVDO TERMINALI</p>
            <p className="receipt-addr">Farg'ona sh., Mustaqillik ko'chasi 12</p>
            <p className="receipt-addr">Tel: +998 90 123 45 67 · INN 302 145 678</p>
          </div>

          <div className="receipt-divider" />

          <div className="receipt-meta">
            <span>Chek №</span>
            <span>
              <b>{sale.id}</b>
            </span>
          </div>
          <div className="receipt-meta">
            <span>Kassa / Sotuvchi</span>
            <span>KASSA-01 / K-12</span>
          </div>
          <div className="receipt-meta">
            <span>Sana</span>
            <span>{date}</span>
          </div>

          <div className="receipt-divider" />

          <div className="receipt-items-head">
            <span>Mahsulot</span>
            <span>Summa</span>
          </div>
          <ul className="receipt-items">
            {sale.lines.map((l) => (
              <li key={l.name}>
                <span className="receipt-item-name">{l.name}</span>
                <span className="receipt-item-sum">{fmt(l.price * l.qty)}</span>
                <small>
                  {l.qty} × {fmt(l.price)} so'm / {l.unit}
                </small>
              </li>
            ))}
          </ul>

          <div className="receipt-divider" />

          <div className="receipt-line">
            <span>Mahsulotlar ({count} dona)</span>
            <span>{fmt(sale.total)}</span>
          </div>
          <div className="receipt-line muted-line">
            <span>QQS 12% (ichida)</span>
            <span>{fmt(vat)}</span>
          </div>
          <div className="receipt-total">
            <span>JAMI</span>
            <strong>{fmt(sale.total)} so'm</strong>
          </div>

          <div className="receipt-divider" />

          <div className="receipt-line">
            <span>{sale.method === "naqd" ? "To'lov · Naqd" : "To'lov · Karta"}</span>
            <span>{fmt(sale.cash)}</span>
          </div>
          {sale.method === "naqd" && (
            <div className="receipt-line">
              <span>Qaytim</span>
              <span>{fmt(sale.change)}</span>
            </div>
          )}

          <div className="receipt-divider" />

          <div className="receipt-footer">
            <Barcode value={sale.id + String(sale.total)} />
            <p className="receipt-code">{sale.id.padStart(12, "0")}</p>
            <p className="receipt-thanks">Xaridingiz uchun rahmat!</p>
            <p className="receipt-small">Chekni saqlab qo'ying · Yana kelib turing</p>
          </div>

          <div className="receipt-notch receipt-notch-bottom" />
        </div>

        <p className="print-note no-print">🖨 Chek printerga yuborilmoqda…</p>

        <div className="receipt-actions no-print">
          <button className="ghost-btn" onClick={() => window.print()}>
            🖨 Chop etish
          </button>
          <button className="confirm-btn" onClick={onClose}>
            Yangi savdo
          </button>
        </div>
      </div>
    </div>
  );
}
