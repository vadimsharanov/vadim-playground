import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { PresenceUser } from '@/features/call/types';

import { PrimaryButton } from './buttons';

type UserRowProps = {
  user: PresenceUser;
  disabled: boolean;
  onCall: () => void;
};

export function UserRow({ user, disabled, onCall }: UserRowProps) {
  return (
    <View style={styles.userRow}>
      <View style={styles.userCopy}>
        <ThemedText type="smallBold">{user.name}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {user.inCall ? 'In a call' : 'Available'}
        </ThemedText>
      </View>
      <PrimaryButton label="Call" disabled={disabled} onPress={onCall} compact />
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  userCopy: {
    flex: 1,
    gap: Spacing.half,
  },
});
