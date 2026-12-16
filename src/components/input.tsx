import { TextInput, type TextInputProps } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { Fonts, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export function Input({
  style,
  placeholderTextColor,
  ...props
}: TextInputProps) {
  const theme = useTheme();

  return (
    <TextInput
      placeholderTextColor={placeholderTextColor ?? theme.textSecondary}
      {...props}
      style={[styles.input, style]}
    />
  );
}

const styles = StyleSheet.create((theme) => ({
  input: {
    borderWidth: 1,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontFamily: Fonts.medium,
    fontSize: 16,
    color: theme.text,
    borderColor: theme.backgroundSelected,
  },
}));
