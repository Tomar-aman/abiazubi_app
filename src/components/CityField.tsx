import React from 'react';
import { StyleSheet, Text } from 'react-native';
import type { City } from '../api/types';
import { useT } from '../i18n';
import { colors, fonts, radii } from '../theme/tokens';
import { Icon } from './Icon';
import { PressableScale } from './motion';

interface CityFieldProps {
  city: City | null;
  placeholder: string;
  onOpen: () => void;
  onClear: () => void;
}

/** City filter box: opens the picker; an X clears the selected city. */
export function CityField({ city, placeholder, onOpen, onClear }: CityFieldProps) {
  const { t } = useT();
  return (
    <PressableScale onPress={onOpen} accessibilityRole="button" style={styles.box}>
      <Icon name="location" size={20} color={colors.teal} />
      <Text style={[styles.text, city && styles.textActive]} numberOfLines={1}>
        {city ? city.name : placeholder}
      </Text>
      {city ? (
        <PressableScale
          onPress={onClear}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t('clearCity')}
        >
          <Icon name="close" size={18} color={colors.n400} />
        </PressableScale>
      ) : null}
      <Icon name="chevron" size={20} color={colors.n500} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  box: {
    height: 52,
    borderRadius: radii.xl,
    backgroundColor: colors.n50,
    borderWidth: 1,
    borderColor: colors.n200,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  text: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.n400,
  },
  textActive: {
    color: colors.n900,
    fontFamily: fonts.medium,
  },
});
