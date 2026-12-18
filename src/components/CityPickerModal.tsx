import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { City } from '../api/types';
import { useT } from '../i18n';
import { colors, fonts, radii } from '../theme/tokens';
import { Icon } from './Icon';
import { AnimatedModal, PressableScale } from './motion';

interface CityPickerModalProps {
  visible: boolean;
  cities: City[];
  selectedCityId: string | null;
  allowAll?: boolean;
  onSelect: (city: City | null) => void;
  onClose: () => void;
}

export function CityPickerModal({
  visible,
  cities,
  selectedCityId,
  allowAll = true,
  onSelect,
  onClose,
}: CityPickerModalProps) {
  const { t } = useT();
  const insets = useSafeAreaInsets();

  const sortedCities = React.useMemo(
    () => [...cities].sort((a, b) => a.name.localeCompare(b.name, 'de')),
    [cities],
  );

  return (
    <AnimatedModal
      visible={visible}
      variant="sheet"
      overlayStyle={styles.overlay}
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.sheet,
          { paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>{t('selectCity')}</Text>
          <PressableScale
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            style={styles.closeBtn}
          >
            <Icon name="close" size={18} color={colors.n700} />
          </PressableScale>
        </View>

        <FlatList
          data={sortedCities}
          keyExtractor={item => item._id}
          ListHeaderComponent={
            allowAll ? (
              <PressableScale
                onPress={() => {
                  onSelect(null);
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.row,
                  !selectedCityId && styles.rowActive,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Icon
                  name="location"
                  size={20}
                  color={!selectedCityId ? colors.teal : colors.n400}
                />
                <Text
                  style={[
                    styles.rowText,
                    !selectedCityId && styles.rowTextActive,
                  ]}
                >
                  {t('allCities')}
                </Text>
                {!selectedCityId ? (
                  <Icon name="check" size={20} color={colors.teal} />
                ) : null}
              </PressableScale>
            ) : undefined
          }
          renderItem={({ item }) => {
            const active = selectedCityId === item._id;
            return (
              <PressableScale
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.row,
                  active && styles.rowActive,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Icon
                  name="location"
                  size={20}
                  color={active ? colors.teal : colors.n400}
                />
                <Text style={[styles.rowText, active && styles.rowTextActive]}>
                  {item.name}
                  {item.zip ? ` (${item.zip})` : ''}
                </Text>
                {active ? (
                  <Icon name="check" size={20} color={colors.teal} />
                ) : null}
              </PressableScale>
            );
          }}
        />
      </View>
    </AnimatedModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '70%',
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    paddingTop: 10,
    paddingHorizontal: 20,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.n200,
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 19,
    color: colors.n900,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.n100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: radii.xl,
    marginBottom: 4,
  },
  rowActive: {
    backgroundColor: colors.tealTint,
  },
  rowText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.n800,
  },
  rowTextActive: {
    fontFamily: fonts.bold,
    color: colors.teal,
  },
});
