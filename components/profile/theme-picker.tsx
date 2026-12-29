"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { RadioGroup } from "radix-ui";

const THEMES = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Oscuro", icon: Moon },
  { value: "system", label: "Igual que mi equipo", icon: Monitor },
];

export function ThemePicker() {
  const { theme, setTheme } = useTheme();

  return (
    <RadioGroup.Root
      aria-label="Tema"
      value={theme}
      onValueChange={setTheme}
      className="grid gap-2 sm:grid-cols-3"
    >
      {THEMES.map(({ value, label, icon: Icon }) => (
        <RadioGroup.Item
          key={value}
          value={value}
          className="data-checked:border-primary data-checked:bg-tag data-checked:text-tag-foreground hover:bg-muted focus-visible:ring-ring/50 flex h-11 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3"
        >
          <Icon aria-hidden className="size-4" />
          {label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
