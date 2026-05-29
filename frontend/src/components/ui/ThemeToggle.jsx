import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "../../themeSlice";
import Icon from "./Icon";

export default function ThemeToggle() {
  const dispatch = useDispatch();
  const { mode } = useSelector((s) => s.theme);

  const handleToggle = () => {
    console.log("🌙 Theme toggle clicked, current mode:", mode);
    dispatch(toggleTheme());
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="p-2 rounded-lg border border-outline-variant hover:border-primary hover:text-primary text-on-surface-variant transition-colors cursor-pointer"
      aria-label={`Switch to ${mode === "dark" ? "light" : "dark"} mode`}
      title={`Switch to ${mode === "dark" ? "Light" : "Dark"} Mode`}
    >
      <Icon name={mode === "dark" ? "light_mode" : "dark_mode"} size={20} />
    </button>
  );
}
