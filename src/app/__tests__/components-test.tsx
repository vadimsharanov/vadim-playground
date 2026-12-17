import { fireEvent, render } from "@testing-library/react-native";
import { router } from "expo-router";

import ComponentsScreen from "@/app/components";

describe("ComponentsScreen", () => {
  test("renders the gallery and goes back", async () => {
    const { getByText } = await render(<ComponentsScreen />);

    expect(getByText("components")).toBeTruthy();
    expect(getByText("text_styles")).toBeTruthy();
    expect(getByText("buttons")).toBeTruthy();
    expect(getByText("inputs")).toBeTruthy();

    fireEvent.press(getByText("back"));
    expect(router.back).toHaveBeenCalled();
  });
});
