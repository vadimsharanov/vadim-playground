import { fireEvent, render } from "@testing-library/react-native";
import { Text } from "react-native";

import { BaseButton } from "@/components/base-button";

describe("BaseButton", () => {
  test("calls onPress", async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <BaseButton onPress={onPress}>
        <Text>Go</Text>
      </BaseButton>,
    );

    fireEvent.press(getByText("Go"));
    expect(onPress).toHaveBeenCalled();
  });

  test("does not call onPress when disabled", async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <BaseButton disabled onPress={onPress}>
        <Text>Go</Text>
      </BaseButton>,
    );

    fireEvent.press(getByText("Go"));
    expect(onPress).not.toHaveBeenCalled();
  });
});
