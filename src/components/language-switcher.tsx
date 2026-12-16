import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { BaseButton } from "@/components/base-button";
import { Text } from "@/components/text";
import { Spacing } from "@/constants/theme";
import {
  APP_LOCALES,
  type AppLocale,
  getAppLocale,
  setAppLocale,
  useTranslation,
} from "@/i18n";

const labels: Record<AppLocale, string> = {
  en: "English",
  lt: "Lietuvių",
};

export function LanguageSwitcher() {
  const t = useTranslation();
  const locale = getAppLocale();

  return (
    <View accessibilityLabel={t("language")} accessibilityRole="radiogroup">
      {APP_LOCALES.map((id) => {
        const selected = id === locale;

        return (
          <BaseButton
            key={id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => setAppLocale(id)}
            style={[styles.option, selected && styles.optionSelected]}
          >
            <Text type="smallBold" raw>
              {labels[id]}
            </Text>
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
