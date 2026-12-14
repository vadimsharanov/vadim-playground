import { useLingui } from '@lingui/react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  APP_LOCALES,
  type AppLocale,
  isAppLocale,
  setAppLocale,
  useTranslation,
} from '@/i18n';

const labels: Record<AppLocale, string> = {
  en: 'English',
  lt: 'Lietuvių',
};

export function LanguageSwitcher() {
  const t = useTranslation();
  const { i18n } = useLingui();
  const theme = useTheme();
  const locale = isAppLocale(i18n.locale) ? i18n.locale : 'en';

  return (
    <View accessibilityLabel={t('language')} accessibilityRole="radiogroup">
      {APP_LOCALES.map((id) => {
        const selected = id === locale;

        return (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => setAppLocale(id)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: selected
                  ? theme.backgroundSelected
                  : 'transparent',
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <ThemedText type="smallBold" raw>
              {labels[id]}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
});
