import { useState } from "react";
import type { Product } from "../types";
import { fmt } from "../format";
import ImageLightbox from "./ImageLightbox";

type Props = {
  product: Product;
  qty: number;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, qty, onAdd }: Props) {
  const photo = product.image;
  const [broken, setBroken] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const tracked = typeof product.stock === "number";
  const stock = product.stock ?? 0;
  const out = tracked && stock <= 0;

  return (
    <button
      className={`product-card${qty > 0 ? " is-active" : ""}${out ? " is-out" : ""}`}
      onClick={() => onAdd(product)}
    >
      {qty > 0 && <span className="product-badge">{qty}</span>}
      {tracked && (
        <span className={`product-stock${out ? " is-out" : stock <= 5 ? " is-low" : ""}`}>
          {out ? "Tugadi" : `Qoldi: ${stock}`}
        </span>
      )}
      <span
        className="product-photo"
        onClick={(e) => {
          if (photo && !broken) {
            e.stopPropagation();
            setZoomOpen(true);
          }
        }}
        style={photo && !broken ? { cursor: "zoom-in" } : undefined}
        title={photo && !broken ? "Rasmni kattalashtirish" : undefined}
      >
        {photo && !broken ? (
          <img src={photo} alt={product.name} loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <span className="product-emoji" aria-hidden>
            {product.emoji}
          </span>
        )}
        <span className="product-unit-tag">{product.unit === "kg" ? "1 kg" : product.unit}</span>
      </span>
      {zoomOpen && photo && !broken && (
        <ImageLightbox images={product.images && product.images.length ? product.images : [photo]} alt={product.name} onClose={() => setZoomOpen(false)} />
      )}
      <span className="product-name">{product.name}</span>
      <span className="product-meta">
        <span className="product-price">{fmt(product.price)}</span>
        <span className="product-unit">so'm / {product.unit}</span>
      </span>
      <span className="product-barcode">{product.barcode}</span>
    </button>
  );
}
