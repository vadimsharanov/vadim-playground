import { fireEvent, render } from "@testing-library/react-native";

import { BUTTON_VARIANTS, Button } from "@/components/button";

describe("Button", () => {
  test.each(BUTTON_VARIANTS)("renders the %s variant", async (variant) => {
    const { getByText } = await render(
      <Button variant={variant} label="ok" onPress={jest.fn()} />,
    );
    expect(getByText("ok")).toBeTruthy();
  });

  test("invokes onPress", async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <Button label="join" onPress={onPress} />,
    );
    fireEvent.press(getByText("join"));
    expect(onPress).toHaveBeenCalled();
  });

  test("renders compact", async () => {
    const { getByText } = await render(
      <Button label="call" compact onPress={jest.fn()} />,
    );
    expect(getByText("call")).toBeTruthy();
  });
});
