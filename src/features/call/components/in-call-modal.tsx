import { useKeepAwake } from 'expo-keep-awake';
import { Modal, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { CallStatus } from '@/features/call/types';

import { ControlButton } from './buttons';

type InCallModalProps = {
  visible: boolean;
  status: CallStatus;
  peerName: string | null;
  muted: boolean;
  onMute: () => void;
  onHangUp: () => void;
};

type InCallViewProps = Omit<InCallModalProps, 'visible'>;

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
      <InCallView status={status} peerName={peerName} muted={muted} onMute={onMute} onHangUp={onHangUp} />
    </Modal>
  );
}

function InCallView({ status, peerName, muted, onMute, onHangUp }: InCallViewProps) {
  useKeepAwake();

  return (
    <ThemedView style={styles.callScreen}>
      <SafeAreaView style={styles.callBody}>
        <ThemedText type="subtitle">{peerName ?? 'Calling'}</ThemedText>
        <ThemedText themeColor="textSecondary">
          {status === 'calling' ? 'Ringing…' : 'On the call'}
        </ThemedText>
        <View style={styles.callControls}>
          <ControlButton label={muted ? 'Unmute' : 'Mute'} onPress={onMute} />
          <ControlButton label="End" onPress={onHangUp} danger />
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  callControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.two,
    marginTop: Spacing.four,
  },
});
