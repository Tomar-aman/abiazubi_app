import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurBlob } from './BlurBlob';
import { GradientView } from './GradientView';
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
    <GradientView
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
        color={colors.orangeBlob}
        blur={50}
        style={styles.orangeGlow}
      />
      <View style={[styles.inner, { paddingBottom }, contentStyle]}>
        {children}
      </View>
    </GradientView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  orangeGlow: {
    right: -60,
    top: -40,
  },
  inner: {
    position: 'relative',
    zIndex: 2,
    paddingHorizontal: 24,
  },
});
