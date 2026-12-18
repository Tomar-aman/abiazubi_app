import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { Button } from './Button';
import { Icon, IconName } from './Icon';
import { AnimatedModal } from './motion';

interface ConfirmDialogProps {
  visible: boolean;
  icon?: IconName;
  title: string;
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  destructive?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  visible,
  icon = 'delete',
  title,
  body,
  cancelLabel,
  confirmLabel,
  destructive = true,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AnimatedModal
      visible={visible}
      variant="dialog"
      overlayStyle={styles.overlay}
      onRequestClose={onCancel}
    >
      <View style={[styles.dialog, shadows.dialog]}>
        <View
          style={[
            styles.ico,
            !destructive && { backgroundColor: colors.tealTint },
          ]}
        >
          <Icon
            name={icon}
            size={26}
            color={destructive ? colors.danger : colors.teal}
          />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
        <View style={styles.btns}>
          <Button
            label={cancelLabel}
            variant="neutral"
            onPress={onCancel}
            disabled={loading}
            style={styles.btn}
          />
          <Button
            label={confirmLabel}
            variant={destructive ? 'danger' : 'primary'}
            onPress={onConfirm}
            loading={loading}
            style={styles.btn}
          />
        </View>
      </View>
    </AnimatedModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  dialog: {
    backgroundColor: colors.white,
    borderRadius: radii.sheet,
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 20,
    alignItems: 'center',
  },
  ico: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.dangerTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 19,
    color: colors.n900,
    textAlign: 'center',
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.n600,
    textAlign: 'center',
    marginTop: 8,
  },
  btns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    width: '100%',
  },
  btn: {
    flex: 1,
    height: 48,
  },
});
