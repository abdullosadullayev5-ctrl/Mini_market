import { useState, useRef } from "react";

type Props = {
  images: string[];
  startIndex?: number;
  alt: string;
  onClose: () => void;
};

export default function ImageLightbox({ images, startIndex = 0, alt, onClose }: Props) {
  const [index, setIndex] = useState(startIndex);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  const zoomIn = () => setScale((s) => Math.min(5, +(s + 0.25).toFixed(2)));
  const zoomOut = () => setScale((s) => Math.max(1, +(s - 0.25).toFixed(2)));
  const reset = () => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  };
  const go = (dir: -1 | 1) => {
    setIndex((i) => {
      const n = images.length;
      return (i + dir + n) % n;
    });
    reset();
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setScale((s) => Math.min(5, Math.max(1, +(s + (e.deltaY < 0 ? 0.25 : -0.25)).toFixed(2))));
  };
  const onDown = (e: React.PointerEvent) => {
    if (scale <= 1) return;
    drag.current = { x: pos.x, y: pos.y, px: e.clientX, py: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    setPos({
      x: drag.current.x + (e.clientX - drag.current.px),
      y: drag.current.y + (e.clientY - drag.current.py),
    });
  };
  const onUp = () => {
    drag.current = null;
  };

  return (
    <div className="img-lightbox" onClick={onClose} role="dialog" aria-modal="true">
      <div className="img-lightbox-inner" onClick={(e) => e.stopPropagation()}>
        <img
          src={images[index]}
          alt={alt}
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
            cursor: scale > 1 ? "grab" : "zoom-in",
          }}
          onWheel={onWheel}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          draggable={false}
        />
        <div className="img-lightbox-bar">
          {images.length > 1 && (
            <button type="button" onClick={() => go(-1)} aria-label="Oldingi rasm">
              ‹
            </button>
          )}
          <button type="button" onClick={zoomOut} aria-label="Kichiklashtirish">
            −
          </button>
          <span>{Math.round(scale * 100)}%</span>
          <button type="button" onClick={zoomIn} aria-label="Kattalashtirish">
            +
          </button>
          <button type="button" onClick={reset} aria-label="Boshlang'ich">
            ↺
          </button>
          {images.length > 1 && (
            <span style={{ minWidth: 34 }}>
              {index + 1}/{images.length}
            </span>
          )}
          {images.length > 1 && (
            <button type="button" onClick={() => go(1)} aria-label="Keyingi rasm">
              ›
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Yopish">
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
