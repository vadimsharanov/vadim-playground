import { Pressable, type PressableProps } from "react-native";

import { Opacity } from "@/constants/theme";

function pressOpacity(disabled?: boolean, pressed?: boolean) {
  if (disabled) {
    return Opacity.disabled;
  }

  if (pressed) {
    return Opacity.pressed;
  }

  return Opacity.opaque;
}

export function BaseButton({
  style,
  disabled,
  accessibilityRole = "button",
  ...props
}: PressableProps) {
  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      disabled={disabled}
      {...props}
      style={(state) => [
        typeof style === "function" ? style(state) : style,
        { opacity: pressOpacity(Boolean(disabled), state.pressed) },
      ]}
    />
  );
}
