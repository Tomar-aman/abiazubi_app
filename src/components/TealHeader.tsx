import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurBlob } from './BlurBlob';
import { colors } from '../theme/tokens';

interface TealHeaderProps {
  children: React.ReactNode;
  paddingBottom?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

export function TealHeader({
  children,
  paddingBottom = 64,
  style,
  contentStyle,
}: TealHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={[colors.teal, colors.tealDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, 12) + 6 },
        style,
      ]}
    >
      <BlurBlob
        size={220}
        color={colors.violetBlob}
        blur={50}
        style={styles.violetGlow}
      />
      <View style={[styles.inner, { paddingBottom }, contentStyle]}>
        {children}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  violetGlow: {
    right: -60,
    top: -40,
  },
  inner: {
    position: 'relative',
    zIndex: 2,
    paddingHorizontal: 24,
  },
});
