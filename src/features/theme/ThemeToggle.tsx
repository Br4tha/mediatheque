import { MoonIcon, SunIcon } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/shared/ui/button";
import { useThemeStore } from "./store";

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggle = useThemeStore((state) => state.toggle);

  // Synchronise React avec un système EXTERNE (le DOM hors de React) : un vrai usage d'effet.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const label = theme === "dark" ? "Passer au thème clair" : "Passer au thème sombre";
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={label} title={label} className="rounded-full">
      {theme === "dark" ? <SunIcon /> : <MoonIcon />}
    </Button>
  );
}
