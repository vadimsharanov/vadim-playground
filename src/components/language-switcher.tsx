import { useLingui } from "@lingui/react";

import { BaseButton } from "@/components/base-button";
import { Text } from "@/components/text";
import { Spacing } from "@/constants/theme";
import {
  APP_LOCALES,
  type AppLocale,
  DEFAULT_LOCALE,
  isAppLocale,
  setAppLocale,
  useTranslation,
} from "@/i18n";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

const labels: Record<AppLocale, string> = {
  en: "English",
  lt: "Lietuvių",
};

export function LanguageSwitcher() {
  const t = useTranslation();
  const { i18n } = useLingui();
  const locale = isAppLocale(i18n.locale) ? i18n.locale : DEFAULT_LOCALE;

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
            style={[styles.option, selected && styles.selected]}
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
  selected: {
    backgroundColor: theme.backgroundSelected,
  },
}));
