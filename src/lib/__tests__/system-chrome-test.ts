import * as SystemUI from "expo-system-ui";
import { StatusBarStyle, UnistylesRuntime } from "react-native-unistyles";

import { Colors } from "@/constants/theme";
import { syncSystemChrome } from "@/lib/system-chrome";

describe("syncSystemChrome", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (UnistylesRuntime as { themeName?: string }).themeName = "light";
    (UnistylesRuntime.getTheme as jest.Mock).mockReturnValue(Colors.light);
  });

  test("applies light chrome", () => {
    syncSystemChrome("light");

    expect(UnistylesRuntime.setRootViewBackgroundColor).toHaveBeenCalledWith(
      Colors.light.background,
    );
    expect(UnistylesRuntime.statusBar.setStyle).toHaveBeenCalledWith(
      StatusBarStyle.Dark,
      true,
    );
    expect(SystemUI.setBackgroundColorAsync).toHaveBeenCalledWith(
      Colors.light.background,
    );
  });

  test("applies dark chrome", () => {
    (UnistylesRuntime.getTheme as jest.Mock).mockReturnValue(Colors.dark);
    syncSystemChrome("dark");

    expect(UnistylesRuntime.statusBar.setStyle).toHaveBeenCalledWith(
      StatusBarStyle.Light,
      true,
    );
  });

  test("no-ops when the theme name is missing", () => {
    (UnistylesRuntime as { themeName?: string }).themeName = undefined;
    syncSystemChrome();

    expect(UnistylesRuntime.setRootViewBackgroundColor).not.toHaveBeenCalled();
  });
});
