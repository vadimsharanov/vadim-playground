import { getSignalingUrl } from "@/lib/signaling-url";

describe("getSignalingUrl", () => {
  const original = process.env.EXPO_PUBLIC_SIGNALING_URL;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.EXPO_PUBLIC_SIGNALING_URL;
    } else {
      process.env.EXPO_PUBLIC_SIGNALING_URL = original;
    }
  });

  test("uses EXPO_PUBLIC_SIGNALING_URL when set", () => {
    process.env.EXPO_PUBLIC_SIGNALING_URL = "https://signal.example";
    expect(getSignalingUrl()).toBe("https://signal.example");
  });

  test("builds a URL from Expo hostUri", () => {
    delete process.env.EXPO_PUBLIC_SIGNALING_URL;
    expect(getSignalingUrl()).toBe("http://192.168.1.10:3001");
  });
});
