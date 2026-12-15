import { useMemo } from "react";
import { StyleSheet } from "react-native";

import { BaseButton } from "@/components/base-button";
import { Text } from "@/components/text";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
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

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  compact,
}: ButtonProps) {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <BaseButton
      onPress={onPress}
      disabled={disabled}
      style={[styles[variant], compact && styles.compact]}
    >
      <Text
        type="smallBold"
        message={label}
        style={{ color: theme.onAccent }}
      />
    </BaseButton>
  );
}

function createStyles(theme: ReturnType<typeof useTheme>) {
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

  return StyleSheet.create({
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
  });
}
