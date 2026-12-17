import { fireEvent, render } from "@testing-library/react-native";

import { InCallModal } from "@/features/call/components/in-call-modal";

describe("InCallModal", () => {
  test("renders nothing when hidden", async () => {
    const { queryByText } = await render(
      <InCallModal
        visible={false}
        status="in-call"
        peerName="Ada"
        muted={false}
        onMute={jest.fn()}
        onHangUp={jest.fn()}
      />,
    );
    expect(queryByText("Ada")).toBeNull();
  });

  test("shows ringing without a peer name", async () => {
    const { getByText } = await render(
      <InCallModal
        visible
        status="calling"
        peerName={null}
        muted={false}
        onMute={jest.fn()}
        onHangUp={jest.fn()}
      />,
    );
    expect(getByText("calling")).toBeTruthy();
    expect(getByText("ringing")).toBeTruthy();
  });

  test("mutes and hangs up", async () => {
    const onMute = jest.fn();
    const onHangUp = jest.fn();
    const { getByText } = await render(
      <InCallModal
        visible
        status="in-call"
        peerName="Ada"
        muted
        onMute={onMute}
        onHangUp={onHangUp}
      />,
    );

    expect(getByText("Ada")).toBeTruthy();
    expect(getByText("on_the_call")).toBeTruthy();
    await fireEvent.press(getByText("unmute"));
    await fireEvent.press(getByText("end"));
    expect(onMute).toHaveBeenCalled();
    expect(onHangUp).toHaveBeenCalled();
  });
});
