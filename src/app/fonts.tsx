import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Fonts, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

const SAMPLE = "The quick brown fox jumps over the lazy dog";

const FONTS = [
  { label: "200 ExtraLight", family: Fonts.extraLight },
  { label: "300 Light", family: Fonts.light },
  { label: "400 Regular", family: Fonts.regular },
  { label: "500 Medium", family: Fonts.medium },
  { label: "600 SemiBold", family: Fonts.semiBold },
  { label: "700 Bold", family: Fonts.bold },
  { label: "800 ExtraBold", family: Fonts.extraBold },
] as const;

const TEXT_TYPES = [
  "title",
  "subtitle",
  "default",
  "small",
  "smallBold",
  "link",
  "linkPrimary",
  "code",
] as const;

export default function FontsScreen() {
  const theme = useTheme();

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
              onPress={router.back}
            >
              <ThemedText type="linkPrimary" message="back" />
            </Pressable>
            <ThemedText type="subtitle" message="fonts" />
          </View>

          <ThemedView type="backgroundElement" style={styles.card}>
            <ThemedText type="smallBold" message="font_weights" />
            {FONTS.map((font) => (
              <View key={font.family} style={styles.specimen}>
                <ThemedText type="small" themeColor="textSecondary" raw>
                  {font.label}
                </ThemedText>
                <Text
                  style={[
                    styles.sample,
                    { color: theme.text, fontFamily: font.family },
                  ]}
                >
                  {SAMPLE}
                </Text>
              </View>
            ))}
          </ThemedView>

          <ThemedView type="backgroundElement" style={styles.card}>
            <ThemedText type="smallBold" message="text_styles" />
            {TEXT_TYPES.map((type) => (
              <View key={type} style={styles.specimen}>
                <ThemedText type="small" themeColor="textSecondary" raw>
                  {type}
                </ThemedText>
                <ThemedText type={type} raw>
                  {SAMPLE}
                </ThemedText>
              </View>
            ))}
          </ThemedView>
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
  specimen: {
    gap: Spacing.one,
  },
  sample: {
    fontSize: 20,
    lineHeight: 28,
  },
});
