import type { CartLine, Product } from "../types";
import { money } from "../format";

type Props = {
  lines: CartLine[];
  total: number;
  count: number;
  onInc: (id: string) => void;
  onDec: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onPay: () => void;
};

export default function CartPanel({
  lines,
  total,
  count,
  onInc,
  onDec,
  onRemove,
  onClear,
  onPay,
}: Props) {
  return (
    <aside className="cart">
      <div className="cart-head">
        <div>
          <h2>Chek</h2>
          <p className="muted">{count} dona mahsulot</p>
        </div>
        <button className="ghost-btn" onClick={onClear} disabled={lines.length === 0}>
          Tozalash
        </button>
      </div>

      <div className="cart-body">
        {lines.length === 0 ? (
          <div className="cart-empty">
            <span>🛒</span>
            <p>Chek bo'sh</p>
            <small>Shtrix-kodni skanerlang yoki mahsulotni bosing — narxi chekka qo'shiladi</small>
          </div>
        ) : (
          <ul className="cart-list">
            {lines.map((line) => {
              const photo = line.product.image;
              return (
                <li key={line.product.id} className="cart-line">
                  <span className="cart-line-thumb">
                    {photo ? (
                      <img src={photo} alt="" />
                    ) : (
                      <span className="cart-line-emoji">{line.product.emoji}</span>
                    )}
                  </span>
                  <div className="cart-line-info">
                    <p className="cart-line-name">{line.product.name}</p>
                    <p className="cart-line-price">
                      {money(line.product.price)} × {line.qty} {line.product.unit}
                    </p>
                  </div>
                  <div className="qty-control">
                    <button onClick={() => onDec(line.product.id)} aria-label="Kamaytirish">
                      −
                    </button>
                    <span>{line.qty}</span>
                    <button onClick={() => onInc(line.product.id)} aria-label="Ko'paytirish">
                      +
                    </button>
                  </div>
                  <p className="cart-line-sum">{money(line.product.price * line.qty)}</p>
                  <button
                    className="remove-btn"
                    onClick={() => onRemove(line.product.id)}
                    aria-label="O'chirish"
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="cart-foot">
        <div className="cart-row">
          <span>Mahsulotlar</span>
          <span>{money(total)}</span>
        </div>
        <div className="cart-row">
          <span>QQS (12% ichida)</span>
          <span>{money(total * 0.12)}</span>
        </div>
        <div className="cart-total">
          <span>Jami</span>
          <strong>{money(total)}</strong>
        </div>
        <button className="pay-btn" onClick={onPay} disabled={lines.length === 0}>
          To'lov qilish
          <span>→</span>
        </button>
      </div>
    </aside>
  );
}

export type { Product };
