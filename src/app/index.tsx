import { useState } from "react";
import { ScrollView, StyleSheet, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { PrimaryButton } from "@/features/call/components/buttons";
import { InCallModal } from "@/features/call/components/in-call-modal";
import { IncomingCallModal } from "@/features/call/components/incoming-call-modal";
import { UserRow } from "@/features/call/components/user-row";
import { CallStatus } from "@/features/call/types";
import { useCall } from "@/features/call/use-call";
import { useTheme } from "@/hooks/use-theme";

export default function HomeScreen() {
  const theme = useTheme();
  const call = useCall();
  const [name, setName] = useState("");
  const inCall = call.status === "calling" || call.status === "in-call";

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <ThemedText type="subtitle">Calls</ThemedText>
          <ThemedText themeColor="textSecondary">
            Join with a name, then tap someone who is online to start a voice
            call.
          </ThemedText>

          <ThemedText type="small" themeColor="textSecondary">
            Signaling: {call.signalingUrl}
          </ThemedText>
          <StatusLine status={call.status} connected={Boolean(call.selfId)} />

          {call.error ? (
            <ThemedView type="backgroundElement" style={styles.banner}>
              <ThemedText type="small">{call.error}</ThemedText>
            </ThemedView>
          ) : null}

          {!call.selfId ? (
            <ThemedView type="backgroundElement" style={styles.card}>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="words"
                returnKeyType="join"
                onSubmitEditing={() => call.register(name)}
                style={[
                  styles.input,
                  { color: theme.text, borderColor: theme.backgroundSelected },
                ]}
              />
              <PrimaryButton
                label="Join"
                disabled={call.status === "disconnected"}
                onPress={() => call.register(name)}
              />
            </ThemedView>
          ) : (
            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold">
                Online as {call.selfName}
              </ThemedText>
              {call.users.length === 0 ? (
                <ThemedText type="small" themeColor="textSecondary">
                  Waiting for someone else to join from another phone.
                </ThemedText>
              ) : (
                call.users.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    disabled={inCall || user.inCall}
                    onCall={() => call.startCall(user)}
                  />
                ))
              )}
            </ThemedView>
          )}
        </ScrollView>
      </SafeAreaView>

      <IncomingCallModal
        visible={call.status === "incoming"}
        name={call.incoming?.name ?? "Someone"}
        onAccept={call.acceptCall}
        onDecline={call.rejectCall}
      />

      <InCallModal
        visible={inCall}
        status={call.status}
        peerName={call.peerName}
        muted={call.muted}
        onMute={call.toggleMute}
        onHangUp={call.hangUp}
      />
    </ThemedView>
  );
}

type StatusLineProps = {
  status: CallStatus;
  connected: boolean;
};

function StatusLine({ status, connected }: StatusLineProps) {
  const label =
    status === "disconnected"
      ? "Signaling server offline"
      : status === "connecting"
        ? "Connecting…"
        : connected
          ? "Online"
          : "Connected — join to appear in the list";

  return <ThemedText type="smallBold">{label}</ThemedText>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    flexDirection: "row",
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    width: "100%",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  card: {
    borderRadius: Spacing.four,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  banner: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
});
