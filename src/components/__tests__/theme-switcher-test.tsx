import { fireEvent, render } from "@testing-library/react-native";

import { ThemeSwitcher } from "@/components/theme-switcher";
import { setThemePreference } from "@/lib/theme-preference";

jest.mock("@/lib/theme-preference", () => {
  const actual = jest.requireActual(
    "@/lib/theme-preference",
  ) as typeof import("@/lib/theme-preference");
  return {
    ...actual,
    getThemePreference: () => "system",
    setThemePreference: jest.fn(),
  };
});

describe("ThemeSwitcher", () => {
  test("lists theme options", async () => {
    const { getByText, getByLabelText } = await render(<ThemeSwitcher />);
    expect(getByLabelText("theme")).toBeTruthy();
    expect(getByText("theme_system")).toBeTruthy();
    expect(getByText("theme_light")).toBeTruthy();
    expect(getByText("theme_dark")).toBeTruthy();
  });

  test("persists a selection", async () => {
    const { getByText } = await render(<ThemeSwitcher />);
    fireEvent.press(getByText("theme_dark"));
    expect(setThemePreference).toHaveBeenCalledWith("dark");
  });
});
