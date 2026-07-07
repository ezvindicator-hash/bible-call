import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
      aria-label="Toggle theme"
      data-testid="button-theme-toggle"
    >
      <Sun className="h-6 w-6 hidden dark:block" />
      <Moon className="h-6 w-6 block dark:hidden" />
    </button>
  );
}
