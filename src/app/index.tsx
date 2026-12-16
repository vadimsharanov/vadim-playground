import { Link } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Input } from "@/components/input";
import { Text } from "@/components/text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { InCallModal } from "@/features/call/components/in-call-modal";
import { IncomingCallModal } from "@/features/call/components/incoming-call-modal";
import { UserRow } from "@/features/call/components/user-row";
import { type CallStatus } from "@/features/call/types";
import { useCall } from "@/features/call/use-call";
import { useTranslation } from "@/i18n";

export default function HomeScreen() {
  const t = useTranslation();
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
          <View style={styles.header}>
            <Text type="subtitle" message="calls" />
            <Link href="./settings" accessibilityRole="link">
              <Text type="linkPrimary" message="settings" />
            </Link>
          </View>
          <Text themeColor="textSecondary" message="join_with_name" />

          <Text
            type="small"
            themeColor="textSecondary"
            message="signaling_url"
            values={{ 0: call.signalingUrl }}
          />
          <StatusLine status={call.status} connected={Boolean(call.selfId)} />

          {call.error ? (
            <ThemedView type="backgroundElement" style={styles.banner}>
              <Text
                type="small"
                message={call.error.message}
                values={call.error.values}
              />
            </ThemedView>
          ) : null}

          {!call.selfId ? (
            <ThemedView type="backgroundElement" style={styles.card}>
              <Input
                value={name}
                onChangeText={setName}
                placeholder={t("your_name")}
                autoCapitalize="words"
                returnKeyType="join"
                onSubmitEditing={() => call.register(name)}
              />
              <Button
                label="join"
                disabled={call.status === "disconnected"}
                onPress={() => call.register(name)}
              />
            </ThemedView>
          ) : (
            <ThemedView type="backgroundElement" style={styles.card}>
              <Text
                type="smallBold"
                message="online_as"
                values={{ 0: call.selfName }}
              />
              {call.users.length === 0 ? (
                <Text
                  type="small"
                  themeColor="textSecondary"
                  message="waiting_for_someone"
                />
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
        name={call.incoming?.name ?? null}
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
      ? "signaling_offline"
      : status === "connecting"
        ? "connecting"
        : connected
          ? "online"
          : "connected_join_list";

  return <Text type="smallBold" message={label} />;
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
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
});
