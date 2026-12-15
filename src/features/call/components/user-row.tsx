import { StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import type { PresenceUser } from "@/features/call/types";

import { PrimaryButton } from "./buttons";

type UserRowProps = {
  user: PresenceUser;
  disabled: boolean;
  onCall: () => void;
};

export function UserRow({ user, disabled, onCall }: UserRowProps) {
  return (
    <View style={styles.userRow}>
      <View style={styles.userCopy}>
        <ThemedText type="smallBold" raw>
          {user.name}
        </ThemedText>
        <ThemedText
          type="small"
          themeColor="textSecondary"
          message={user.inCall ? "in_a_call" : "available"}
        />
      </View>
      <PrimaryButton
        label="call"
        disabled={disabled}
        onPress={onCall}
        compact
      />
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  userCopy: {
    flex: 1,
    gap: Spacing.half,
  },
});
