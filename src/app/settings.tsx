import { Link, router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";

import { LanguageSwitcher } from "@/components/language-switcher";
import { Text } from "@/components/text";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";

export default function SettingsScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              hitSlop={Spacing.two}
              onPress={() => router.back()}
            >
              <Text type="linkPrimary" message="back" />
            </Pressable>
            <Text type="subtitle" message="settings" />
          </View>

          <ThemedView type="backgroundElement" style={styles.card}>
            <Text type="smallBold" message="theme" />
            <ThemeSwitcher />
          </ThemedView>

          <ThemedView type="backgroundElement" style={styles.card}>
            <Text type="smallBold" message="language" />
            <LanguageSwitcher />
          </ThemedView>

          <Link href="./components" asChild>
            <Pressable accessibilityRole="button">
              <ThemedView type="backgroundElement" style={styles.card}>
                <Text type="smallBold" message="components" />
              </ThemedView>
            </Pressable>
          </Link>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    flexDirection: "row",
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    width: "100%",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: Spacing.two,
  },
  card: {
    borderRadius: Spacing.four,
    padding: Spacing.three,
    gap: Spacing.three,
  },
});
