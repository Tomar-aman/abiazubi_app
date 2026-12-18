import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii } from '../theme/tokens';
import { Icon, IconName } from './Icon';
import { PressableScale } from './motion';

interface ContactRowProps {
  icon: IconName;
  label: string;
  value: string;
  onPress?: () => void;
  greyTile?: boolean;
  preserveLabelCase?: boolean;
}

export function ContactRow({
  icon,
  label,
  value,
  onPress,
  greyTile = false,
  preserveLabelCase = false,
}: ContactRowProps) {
  const content = (
    <View style={styles.row}>
      <View style={[styles.tile, greyTile && styles.tileGrey]}>
        <Icon
          name={icon}
          size={greyTile ? 18 : 20}
          color={greyTile ? colors.n700 : colors.teal}
        />
      </View>
      <View style={styles.textWrap}>
        <Text style={[styles.label, preserveLabelCase && styles.labelNormal]}>
          {label}
        </Text>
        <Text style={styles.value} selectable>
          {value}
        </Text>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <PressableScale
        onPress={onPress}
        style={({ pressed }) => [pressed && { opacity: 0.72 }]}
      >
        {content}
      </PressableScale>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.tealTint,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  tileGrey: {
    backgroundColor: colors.n50,
  },
  textWrap: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    color: colors.n400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  labelNormal: {
    textTransform: 'none',
    fontSize: 11,
  },
  value: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.n800,
    marginTop: 1,
  },
});
