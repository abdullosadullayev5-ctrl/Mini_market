import { useState } from "react";
import type { PaymentMethod } from "../types";
import { money } from "../format";

type Props = {
  total: number;
  onClose: () => void;
  onConfirm: (cash: number, method: PaymentMethod) => void;
};

const QUICK = [5000, 10000, 20000, 50000, 100000];

export default function PaymentModal({ total, onClose, onConfirm }: Props) {
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [cashInput, setCashInput] = useState("");

  const cash = method === "karta" ? total : Number(cashInput || 0);
  const change = cash - total;
  const enough = method === "karta" || (method === "naqd" && cash >= total);

  const press = (key: string) => {
    if (key === "del") {
      setCashInput((v) => v.slice(0, -1));
    } else if (key === "clear") {
      setCashInput("");
    } else {
      setCashInput((v) => (v.length >= 9 ? v : (v + key).replace(/^0+(?=\d)/, "")));
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <p className="eyebrow">{method ? "To'lov" : "1-qadam · To'lov usuli"}</p>
            <h2>{money(total)}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Yopish">
            ×
          </button>
        </div>

        {!method ? (
          <>
            <p className="pick-hint">Naqd yoki karta — bittasini tanlang</p>
            <div className="method-pick">
              <button className="method-card" onClick={() => setMethod("naqd")}>
                <span>💵</span>
                <strong>Naqd</strong>
                <small>Pul qabul qilish va qaytim</small>
              </button>
              <button className="method-card" onClick={() => setMethod("karta")}>
                <span>💳</span>
                <strong>Karta</strong>
                <small>Terminal orqali to'lov</small>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="method-switch">
              <button
                className={method === "naqd" ? "is-active" : ""}
                onClick={() => setMethod("naqd")}
              >
                💵 Naqd
              </button>
              <button
                className={method === "karta" ? "is-active" : ""}
                onClick={() => setMethod("karta")}
              >
                💳 Karta
              </button>
            </div>

            {method === "naqd" ? (
              <>
                <div className="cash-display">
                  <span>Naqd pul</span>
                  <strong>{cash ? money(cash) : "0 so'm"}</strong>
                </div>

                <div className="quick-row">
                  {QUICK.map((q) => (
                    <button key={q} onClick={() => setCashInput(String(q))}>
                      {q / 1000}k
                    </button>
                  ))}
                  <button className="exact" onClick={() => setCashInput(String(total))}>
                    Aniq
                  </button>
                </div>

                <div className="keypad">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "del"].map((k) => (
                    <button key={k} onClick={() => press(k)}>
                      {k === "clear" ? "C" : k === "del" ? "⌫" : k}
                    </button>
                  ))}
                </div>

                <div className={`change-row${enough ? "" : " is-warning"}`}>
                  <span>{enough ? "Qaytim" : "Yetarli emas"}</span>
                  <strong>{enough ? money(Math.max(change, 0)) : money(Math.abs(change))}</strong>
                </div>
              </>
            ) : (
              <div className="card-pay">
                <span>💳</span>
                <p>Kartani terminalga o'kazing</p>
                <small>Summa: {money(total)}</small>
              </div>
            )}

            <button className="confirm-btn" disabled={!enough} onClick={() => onConfirm(cash, method)}>
              {method === "naqd" ? "Naqd to'lovni tasdiqlash" : "Karta to'lovini tasdiqlash"}
            </button>
            <button className="back-link" onClick={() => setMethod(null)}>
              ← To'lov usulini o'zgartirish
            </button>
          </>
        )}
      </div>
    </div>
  );
}
