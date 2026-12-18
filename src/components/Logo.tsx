import React from 'react';
import { Image, StyleSheet } from 'react-native';

// The official logo, unchanged (design/brand/abiazubi-logo-original.png, background removed and trimmed).
const LOGO = require('../../assets/images/logo-full.png');
const RATIO = 4.571; // width / height

interface LogoProps {
  /** Scale: the logo is about 2.2 × this value high (22 → 48 px). */
  size?: number;
  /** Horizontal position in its container (default: centred). */
  align?: 'center' | 'left';
}

/** The complete Abi Azubi logo incl. "Entdecke deine Region!". Use it on light backgrounds. */
export function Logo({ size = 22, align = 'center' }: LogoProps) {
  const height = Math.round(size * 2.2);
  return (
    <Image
      source={LOGO}
      style={[
        align === 'left' ? styles.left : styles.center,
        { height, width: Math.round(height * RATIO) },
      ]}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel="Abi Azubi – Entdecke deine Region!"
    />
  );
}

const styles = StyleSheet.create({
  center: {
    alignSelf: 'center',
  },
  left: {
    alignSelf: 'flex-start',
  },
});
