import { Pressable, StyleSheet } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { MessageId } from "@/locales/message-id";

type PrimaryButtonProps = {
  label: MessageId;
  onPress: () => void;
  disabled?: boolean;
  compact?: boolean;
};

export function PrimaryButton({
  label,
  onPress,
  disabled,
  compact,
}: PrimaryButtonProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        {
          backgroundColor: theme.accent,
          opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
        },
      ]}
    >
      <ThemedText
        type="smallBold"
        message={label}
        style={{ color: theme.onAccent }}
      />
    </Pressable>
  );
}

type DangerButtonProps = {
  label: MessageId;
  onPress: () => void;
};

export function DangerButton({ label, onPress }: DangerButtonProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.danger, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <ThemedText
        type="smallBold"
        message={label}
        style={{ color: theme.onAccent }}
      />
    </Pressable>
  );
}

type ControlButtonProps = {
  label: MessageId;
  onPress: () => void;
  danger?: boolean;
};

export function ControlButton({ label, onPress, danger }: ControlButtonProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.controlButton,
        {
          backgroundColor: danger ? theme.danger : theme.control,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <ThemedText
        type="smallBold"
        message={label}
        style={{ color: theme.onAccent }}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    alignItems: "center",
  },
  buttonCompact: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  controlButton: {
    minWidth: 96,
    borderRadius: 999,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    alignItems: "center",
  },
});
