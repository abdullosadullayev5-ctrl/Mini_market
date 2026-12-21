import { useTheme } from "../theme";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const light = theme === "light";
  const label = light ? "Tungi rejim" : "Kunduzgi rejim";

  return (
    <button
      className="theme-toggle"
      onClick={toggle}
      title={label}
      aria-label={label}
      aria-pressed={light}
    >
      <span aria-hidden>{light ? "🌙" : "☀️"}</span>
      <span>{light ? "Tun" : "Kun"}</span>
    </button>
  );
}
