import * as SystemUI from "expo-system-ui";
import {
  StatusBarStyle,
  UnistylesRuntime,
  type AppThemeName,
} from "react-native-unistyles";

export function syncSystemChrome(themeName?: AppThemeName) {
  const name = themeName ?? UnistylesRuntime.themeName;

  if (name !== "light" && name !== "dark") {
    return;
  }

  const background = UnistylesRuntime.getTheme(name).background;

  UnistylesRuntime.setRootViewBackgroundColor(background);
  UnistylesRuntime.statusBar.setStyle(
    name === "dark" ? StatusBarStyle.Light : StatusBarStyle.Dark,
    true,
  );
  void SystemUI.setBackgroundColorAsync(background);
}
