import { Appearance } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Colors } from "@/constants/theme";
import { syncSystemChrome } from "@/lib/system-chrome";
import { getThemePreference } from "@/lib/theme-preference";

const appThemes = {
  light: Colors.light,
  dark: Colors.dark,
} as const;

type AppThemes = typeof appThemes;

declare module "react-native-unistyles" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- Unistyles module augmentation
  export interface UnistylesThemes extends AppThemes {}
}

const preference = getThemePreference();

if (preference === "system") {
  Appearance.setColorScheme("unspecified");
} else {
  Appearance.setColorScheme(preference);
}

StyleSheet.configure({
  themes: appThemes,
  settings:
    preference === "system"
      ? { adaptiveThemes: true }
      : { initialTheme: preference },
});

syncSystemChrome();
