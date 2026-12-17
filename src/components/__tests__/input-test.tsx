import { fireEvent, render } from "@testing-library/react-native";

import { Input } from "@/components/input";

describe("Input", () => {
  test("forwards value changes", async () => {
    const onChangeText = jest.fn();
    const { getByPlaceholderText } = await render(
      <Input placeholder="Your name" value="" onChangeText={onChangeText} />,
    );

    fireEvent.changeText(getByPlaceholderText("Your name"), "Vadim");
    expect(onChangeText).toHaveBeenCalledWith("Vadim");
  });
});
