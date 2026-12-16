import { StyleSheet } from "react-native-unistyles";

import { BaseButton } from "@/components/base-button";
import { Text } from "@/components/text";
import { Radius, Spacing } from "@/constants/theme";
import type { MessageId } from "@/locales/message-id";

export const BUTTON_VARIANTS = [
  "primary",
  "danger",
  "control",
  "destructive",
] as const;

export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

type ButtonProps = {
  label: MessageId;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  compact?: boolean;
};

const solid = {
  borderRadius: Spacing.three,
  paddingVertical: Spacing.two,
  paddingHorizontal: Spacing.four,
  alignItems: "center" as const,
};

const pill = {
  minWidth: 96,
  borderRadius: Radius.full,
  paddingVertical: Spacing.two,
  paddingHorizontal: Spacing.four,
  alignItems: "center" as const,
};

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  compact,
}: ButtonProps) {
  return (
    <BaseButton
      onPress={onPress}
      disabled={disabled}
      style={[styles[variant], compact && styles.compact]}
    >
      <Text type="smallBold" message={label} themeColor="onAccent" />
    </BaseButton>
  );
}

const styles = StyleSheet.create((theme) => ({
  primary: {
    ...solid,
    backgroundColor: theme.accent,
  },
  danger: {
    ...solid,
    backgroundColor: theme.danger,
  },
  control: {
    ...pill,
    backgroundColor: theme.control,
  },
  destructive: {
    ...pill,
    backgroundColor: theme.danger,
  },
  compact: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
}));
