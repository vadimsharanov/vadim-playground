import { Modal, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { DangerButton, PrimaryButton } from './buttons';

type IncomingCallModalProps = {
  visible: boolean;
  name: string;
  onAccept: () => void;
  onDecline: () => void;
};

export function IncomingCallModal({
  visible,
  name,
  onAccept,
  onDecline,
}: IncomingCallModalProps) {
  const theme = useTheme();

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]}>
        <ThemedView type="backgroundElement" style={styles.incomingCard}>
          <ThemedText type="subtitle">{name}</ThemedText>
          <ThemedText themeColor="textSecondary">is calling you</ThemedText>
          <View style={styles.incomingActions}>
            <DangerButton label="Decline" onPress={onDecline} />
            <PrimaryButton label="Accept" onPress={onAccept} />
          </View>
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.four,
  },
  incomingCard: {
    borderRadius: Spacing.four,
    padding: Spacing.four,
    gap: Spacing.two,
    alignItems: 'center',
  },
  incomingActions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
});
