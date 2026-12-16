import { Appearance } from "react-native";
import { UnistylesRuntime } from "react-native-unistyles";

import { storage } from "@/lib/storage";
import { syncSystemChrome } from "@/lib/system-chrome";

const THEME_KEY = "theme";

export const THEME_PREFERENCES = ["system", "light", "dark"] as const;

export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export function isThemePreference(
  value: string | null | undefined,
): value is ThemePreference {
  return THEME_PREFERENCES.includes(value as ThemePreference);
}

export function getThemePreference(): ThemePreference {
  try {
    const stored = storage.getString(THEME_KEY);
    return isThemePreference(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

export function applyThemePreference(preference: ThemePreference) {
  if (preference === "system") {
    UnistylesRuntime.setAdaptiveThemes(true);
    Appearance.setColorScheme("unspecified");
    syncSystemChrome();
    return;
  }

  UnistylesRuntime.setAdaptiveThemes(false);
  UnistylesRuntime.setTheme(preference);
  Appearance.setColorScheme(preference);
  syncSystemChrome(preference);
}

export function setThemePreference(preference: ThemePreference) {
  storage.set(THEME_KEY, preference);
  applyThemePreference(preference);
}
