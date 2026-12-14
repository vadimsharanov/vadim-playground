import Constants from "expo-constants";

export function getSignalingUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_SIGNALING_URL;
  if (fromEnv) {
    return fromEnv;
  }

  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(":")[0];
  return `http://${host ?? "localhost"}:3001`;
}
