import { I18nProvider, type TransRenderProps } from '@lingui/react';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { Text, useColorScheme } from 'react-native';

import { i18n } from '@/i18n';

function DefaultComponent({ children }: TransRenderProps) {
  return <Text>{children}</Text>;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <I18nProvider i18n={i18n} defaultComponent={DefaultComponent}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }} />
      </ThemeProvider>
    </I18nProvider>
  );
}
