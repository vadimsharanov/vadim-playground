import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { SafeAreaView } from "react-native-safe-area-context";

import { BaseButton } from "@/components/base-button";
import { BUTTON_VARIANTS, Button } from "@/components/button";
import { Input } from "@/components/input";
import { TEXT_TYPES, Text } from "@/components/text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useTranslation } from "@/i18n";

const SAMPLE = "The quick brown fox jumps over the lazy dog";

function noop() {}

export default function ComponentsScreen() {
  const t = useTranslation();
  const [value, setValue] = useState("");

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              hitSlop={Spacing.two}
              onPress={router.back}
            >
              <Text type="linkPrimary" message="back" />
            </Pressable>
            <Text type="subtitle" message="components" />
          </View>

          <ThemedView type="backgroundElement" style={styles.card}>
            <Text type="smallBold" message="text_styles" />
            {TEXT_TYPES.map((type) => (
              <View key={type} style={styles.specimen}>
                <Text type="small" themeColor="textSecondary" raw>
                  {type}
                </Text>
                <Text type={type} raw>
                  {SAMPLE}
                </Text>
              </View>
            ))}
          </ThemedView>

          <ThemedView type="backgroundElement" style={styles.card}>
            <Text type="smallBold" message="buttons" />
            {BUTTON_VARIANTS.map((variant) => (
              <View key={variant} style={styles.specimen}>
                <Text type="small" themeColor="textSecondary" raw>
                  {variant}
                </Text>
                <Button variant={variant} label="ok" onPress={noop} />
              </View>
            ))}
            <View style={styles.specimen}>
              <Text type="small" themeColor="textSecondary" raw>
                compact
              </Text>
              <Button label="call" compact onPress={noop} />
            </View>
            <View style={styles.specimen}>
              <Text
                type="small"
                themeColor="textSecondary"
                message="disabled"
              />
              <Button label="join" disabled onPress={noop} />
            </View>
            <View style={styles.specimen}>
              <Text type="small" themeColor="textSecondary" raw>
                BaseButton
              </Text>
              <BaseButton onPress={noop} style={styles.basePreview}>
                <Text type="smallBold" message="ok" />
              </BaseButton>
            </View>
          </ThemedView>

          <ThemedView type="backgroundElement" style={styles.card}>
            <Text type="smallBold" message="inputs" />
            <Input
              value={value}
              onChangeText={setValue}
              placeholder={t("your_name")}
            />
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
  basePreview: {
    alignSelf: "flex-start",
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
});
