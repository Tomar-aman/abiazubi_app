import React, { useState } from 'react';
import {
  Image,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { resolveMediaUrl } from '../config/env';
import { colors, fonts } from '../theme/tokens';
import { getCompanyInitials, getMarkColor } from '../utils/format';

interface CompanyLogoProps {
  name: string;
  logoUrl?: string | null;
  size?: number;
  radius?: number;
  borderless?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function CompanyLogo({
  name,
  logoUrl,
  size = 56,
  radius = 12,
  borderless = false,
  style,
}: CompanyLogoProps) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(logoUrl);
  const markSize = Math.round(size * 0.72);
  const markRadius = Math.round(radius * 0.84);
  const fontSize = Math.max(11, Math.round(size * 0.25));

  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: radius,
        },
        borderless ? styles.borderless : styles.bordered,
        style,
      ]}
    >
      {resolved && !failed ? (
        <Image
          source={{ uri: resolved }}
          style={{
            width: size - (borderless ? 0 : 2),
            height: size - (borderless ? 0 : 2),
            borderRadius: radius,
          }}
          resizeMode="cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <View
          style={[
            styles.mark,
            {
              width: markSize,
              height: markSize,
              borderRadius: markRadius,
              backgroundColor: getMarkColor(name),
            },
          ]}
        >
          <Text style={[styles.initials, { fontSize }]}>
            {getCompanyInitials(name)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.white,
    borderColor: colors.n200,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  },
  bordered: {
    borderWidth: 1,
  },
  borderless: {
    borderWidth: 0,
  },
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: fonts.bold,
    color: colors.white,
  },
});
