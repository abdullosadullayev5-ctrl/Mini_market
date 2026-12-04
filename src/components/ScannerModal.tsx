import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import type { IScannerControls } from "@zxing/browser";

type Props = {
  /** Kod topilsa true qaytaradi — modal yopiladi */
  onDetect: (code: string) => boolean;
  onClose: () => void;
};

export default function ScannerModal({ onDetect, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const detectRef = useRef(onDetect);
  const closeRef = useRef(onClose);
  detectRef.current = onDetect;
  closeRef.current = onClose;

  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"wait" | "live" | "error">("wait");
  const [lastCode, setLastCode] = useState("");
  const [miss, setMiss] = useState(false);
  const lastRef = useRef({ code: "", at: 0 });

  useEffect(() => {
    let stopped = false;
    const reader = new BrowserMultiFormatReader();

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Bu brauzer kamerani qo'llab-quvvatlamaydi.");
        setPhase("error");
        return;
      }
      try {
        const controls = await reader.decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: "environment" },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          },
          videoRef.current!,
          (result) => {
            if (!result || stopped) return;
            const text = result.getText();
            const now = Date.now();
            // Bir xil kodni ketma-ket qayta ishlamaymiz
            if (text === lastRef.current.code && now - lastRef.current.at < 1500) return;
            lastRef.current = { code: text, at: now };
            setLastCode(text);
            if (detectRef.current(text)) {
              setMiss(false);
              closeRef.current();
            } else {
              setMiss(true);
            }
          }
        );
        if (stopped) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
        setPhase("live");
      } catch (e) {
        const name = (e as { name?: string })?.name ?? "";
        setError(
          name === "NotFoundError" || name === "OverconstrainedError"
            ? "Kompyuterda kamera topilmadi. USB kamera ulang yoki qurilma sozlamalarini tekshiring."
            : "Kamera ruxsati berilmadi. Manzil qatoridagi kamera belgisidan ruxsat bering va qayta urinib ko'ring."
        );
        setPhase("error");
      }
    };

    void start();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      stopped = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!miss) return;
    const t = setTimeout(() => setMiss(false), 2200);
    return () => clearTimeout(t);
  }, [miss, lastCode]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal scanner-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <p className="eyebrow">Kamera skaneri</p>
            <h2>Shtrix-kodni o'qing</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Yopish">
            ×
          </button>
        </div>

        <div className="scanner-stage">
          <video ref={videoRef} className="scanner-video" muted playsInline autoPlay />
          <div className="scanner-frame" aria-hidden>
            <span className="scanner-line" />
          </div>
          {phase === "wait" && (
            <div className="scanner-error is-wait">
              <span className="scanner-spinner" aria-hidden />
              Kamera ruxsati so'ralmoqda… Brauzerdagi “Ruxsat berish” tugmasini bosing.
            </div>
          )}
          {phase === "error" && <div className="scanner-error">{error}</div>}
        </div>

        <p className={`scanner-hint${miss ? " is-err" : ""}`}>
          {miss
            ? `${lastCode} — bazada topilmadi. Boshqa mahsulot kodini tuting.`
            : phase === "live"
              ? "Kodni ramka ichiga tuting — mahsulot nomi va narxi o'zi chiqadi."
              : "Kamera ochilishi bilan kod o'zi o'qiladi."}
        </p>
      </div>
    </div>
  );
}
