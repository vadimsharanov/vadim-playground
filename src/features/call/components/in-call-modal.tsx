import { useKeepAwake } from "expo-keep-awake";
import { Modal, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import type { CallStatus } from "@/features/call/types";

type InCallModalProps = {
  visible: boolean;
  status: CallStatus;
  peerName: string | null;
  muted: boolean;
  onMute: () => void;
  onHangUp: () => void;
};

type InCallViewProps = Omit<InCallModalProps, "visible">;

export function InCallModal({
  visible,
  status,
  peerName,
  muted,
  onMute,
  onHangUp,
}: InCallModalProps) {
  if (!visible) {
    return null;
  }

  return (
    <Modal visible animationType="slide">
      <InCallView
        status={status}
        peerName={peerName}
        muted={muted}
        onMute={onMute}
        onHangUp={onHangUp}
      />
    </Modal>
  );
}

function InCallView({
  status,
  peerName,
  muted,
  onMute,
  onHangUp,
}: InCallViewProps) {
  useKeepAwake();

  return (
    <ThemedView style={styles.callScreen}>
      <SafeAreaView style={styles.callBody}>
        {peerName ? (
          <Text type="subtitle" raw>
            {peerName}
          </Text>
        ) : (
          <Text type="subtitle" message="calling" />
        )}
        <Text
          themeColor="textSecondary"
          message={status === "calling" ? "ringing" : "on_the_call"}
        />
        <View style={styles.callControls}>
          <Button
            variant="control"
            label={muted ? "unmute" : "mute"}
            onPress={onMute}
          />
          <Button variant="destructive" label="end" onPress={onHangUp} />
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  callScreen: {
    flex: 1,
  },
  callBody: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  callControls: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.two,
    marginTop: Spacing.four,
  },
});
