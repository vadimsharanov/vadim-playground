import { View, type ViewProps } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { type ThemeColor } from "@/constants/theme";

export type ThemedViewProps = ViewProps & {
  type?: ThemeColor;
};

export function ThemedView({
  style,
  type = "background",
  ...otherProps
}: ThemedViewProps) {
  return <View style={[styles[type], style]} {...otherProps} />;
}

const styles = StyleSheet.create((theme) => ({
  text: { backgroundColor: theme.text },
  background: { backgroundColor: theme.background },
  backgroundElement: { backgroundColor: theme.backgroundElement },
  backgroundSelected: { backgroundColor: theme.backgroundSelected },
  textSecondary: { backgroundColor: theme.textSecondary },
  accent: { backgroundColor: theme.accent },
  danger: { backgroundColor: theme.danger },
  onAccent: { backgroundColor: theme.onAccent },
  control: { backgroundColor: theme.control },
  overlay: { backgroundColor: theme.overlay },
}));
