import { useState } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { BaseButton } from "@/components/base-button";
import { Text } from "@/components/text";
import { Spacing } from "@/constants/theme";
import { useTranslation } from "@/i18n";
import {
  THEME_PREFERENCES,
  type ThemePreference,
  getThemePreference,
  setThemePreference,
} from "@/lib/theme-preference";
import type { MessageId } from "@/locales/message-id";

const labels: Record<ThemePreference, MessageId> = {
  system: "theme_system",
  light: "theme_light",
  dark: "theme_dark",
};

export function ThemeSwitcher() {
  const t = useTranslation();
  const [preference, setPreference] = useState(getThemePreference);

  return (
    <View accessibilityLabel={t("theme")} accessibilityRole="radiogroup">
      {THEME_PREFERENCES.map((id) => {
        const selected = id === preference;

        return (
          <BaseButton
            key={id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => {
              setThemePreference(id);
              setPreference(id);
            }}
            style={[styles.option, selected && styles.optionSelected]}
          >
            <Text type="smallBold" message={labels[id]} />
          </BaseButton>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  optionSelected: {
    backgroundColor: theme.backgroundSelected,
  },
}));
