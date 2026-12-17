import { fireEvent, render } from "@testing-library/react-native";

import { IncomingCallModal } from "@/features/call/components/incoming-call-modal";

describe("IncomingCallModal", () => {
  test("shows the caller name", async () => {
    const { getByText } = await render(
      <IncomingCallModal
        visible
        name="Ada"
        onAccept={jest.fn()}
        onDecline={jest.fn()}
      />,
    );
    expect(getByText("Ada")).toBeTruthy();
    expect(getByText("is_calling_you")).toBeTruthy();
  });

  test("falls back when the name is missing", async () => {
    const { getByText } = await render(
      <IncomingCallModal
        visible
        name={null}
        onAccept={jest.fn()}
        onDecline={jest.fn()}
      />,
    );
    expect(getByText("someone")).toBeTruthy();
  });

  test("accepts and declines", async () => {
    const onAccept = jest.fn();
    const onDecline = jest.fn();
    const { getByText } = await render(
      <IncomingCallModal
        visible
        name="Ada"
        onAccept={onAccept}
        onDecline={onDecline}
      />,
    );

    await fireEvent.press(getByText("accept"));
    await fireEvent.press(getByText("decline"));
    expect(onAccept).toHaveBeenCalled();
    expect(onDecline).toHaveBeenCalled();
  });
});
