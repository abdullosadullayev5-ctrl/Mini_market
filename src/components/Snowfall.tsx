import type { CSSProperties } from "react";

/** Qordan yog'ayotgan yumshoq qor — sahifa tepasidan pastga tushadi */
const FLAKES = Array.from({ length: 55 }, (_, i) => {
  const left = (i * 97) % 100; // 0..99 %
  const size = 4 + ((i * 7) % 6) * 1.6; // 4..12 px
  const drift = (i % 2 === 0 ? 1 : -1) * (12 + ((i * 13) % 34));
  return {
    left,
    size,
    drift,
    delay: (((i * 37) % 100) / 100) * 12, // 0..12 s
    duration: 10 + ((i * 11) % 9), // 10..18 s
    opacity: 0.5 + (((i * 17) % 5) / 10), // 0.5..0.9
  };
});

export default function Snowfall() {
  return (
    <div className="snowfall" aria-hidden>
      {FLAKES.map((f, i) => (
        <i
          key={i}
          style={
            {
              "--l": `${f.left}%`,
              "--size": `${f.size}px`,
              "--drift": `${f.drift}px`,
              "--d": `${f.delay}s`,
              "--dur": `${f.duration}s`,
              "--op": f.opacity,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
