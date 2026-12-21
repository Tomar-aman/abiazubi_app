import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { GradientView } from './GradientView';
import { PressableScale } from './motion';

type Variant = 'primary' | 'outline' | 'teal' | 'neutral' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  accessibilityLabel,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const content = (
    <View style={styles.inner}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            variant === 'outline' || variant === 'neutral'
              ? colors.teal
              : colors.white
          }
        />
      ) : (
        <>
          {leftIcon}
          <Text
            style={[
              styles.textBase,
              variant === 'outline' && styles.textOutline,
              variant === 'teal' && styles.textTeal,
              variant === 'neutral' && styles.textNeutral,
              variant === 'danger' && styles.textDanger,
              textStyle,
            ]}
          >
            {label}
          </Text>
          {rightIcon}
        </>
      )}
    </View>
  );

  if (variant === 'primary') {
    return (
      <PressableScale
        onPress={onPress}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        style={({ pressed }) => [
          styles.primaryWrap,
          shadows.glowOrange,
          pressed && !isDisabled && styles.pressed,
          isDisabled && styles.disabled,
          style,
        ]}
      >
        <GradientView
          colors={[colors.orange, colors.orangeDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.primaryGrad}
        >
          {content}
        </GradientView>
      </PressableScale>
    );
  }

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.base,
        variant === 'outline' && styles.outline,
        variant === 'teal' && styles.teal,
        variant === 'neutral' && styles.neutral,
        variant === 'danger' && styles.danger,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {content}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  // No overflow:hidden here: on iOS it would clip the glow shadow.
  primaryWrap: {
    height: 56,
    borderRadius: radii.xl,
  },
  primaryGrad: {
    flex: 1,
    alignSelf: 'stretch',
    borderRadius: radii.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  base: {
    height: 56,
    borderRadius: radii.xl,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  outline: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.teal,
  },
  teal: {
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.teal,
  },
  neutral: {
    height: 48,
    backgroundColor: colors.n100,
  },
  danger: {
    height: 48,
    backgroundColor: colors.danger,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  textBase: {
    fontFamily: fonts.bold,
    fontSize: 16,
    letterSpacing: 0.5,
    color: colors.white,
  },
  textOutline: {
    color: colors.teal,
  },
  textTeal: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    letterSpacing: 0,
  },
  textNeutral: {
    color: colors.n700,
    fontSize: 14,
    letterSpacing: 0,
  },
  textDanger: {
    fontSize: 14,
    letterSpacing: 0,
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.6,
  },
});
