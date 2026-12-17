import { fireEvent, render } from "@testing-library/react-native";
import { router } from "expo-router";

import SettingsScreen from "@/app/settings";

describe("SettingsScreen", () => {
  test("renders sections and goes back", async () => {
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText("settings")).toBeTruthy();
    expect(getByText("theme")).toBeTruthy();
    expect(getByText("language")).toBeTruthy();
    expect(getByText("components")).toBeTruthy();

    fireEvent.press(getByText("back"));
    expect(router.back).toHaveBeenCalled();
  });
});
