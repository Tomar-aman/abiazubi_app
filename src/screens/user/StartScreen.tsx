import React, { useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useCities } from '../../api/public';
import { Button } from '../../components/Button';
import { CityPickerModal } from '../../components/CityPickerModal';
import { Icon } from '../../components/Icon';
import { Logo } from '../../components/Logo';
import { useScreenText } from '../../api/screenTexts';
import { useT } from '../../i18n';
import type { UserTabParamList } from '../../navigation/types';
import { useAppData } from '../../store/AppDataContext';
import { BlurBlob } from '../../components/BlurBlob';
import { colors, fonts, radii, shadows } from '../../theme/tokens';
import { PressableScale } from '../../components/motion';

type Props = BottomTabScreenProps<UserTabParamList, 'Start'>;

export function StartScreen({ navigation }: Props) {
  const { t } = useT();
  const st = useScreenText();
  const insets = useSafeAreaInsets();
  const { selectedCity, setSelectedCity } = useAppData();
  const { data: citiesData } = useCities();
  const [pickerOpen, setPickerOpen] = useState(false);

  const cities = citiesData?.items ?? [];

  const handleStartSearch = () => {
    navigation.navigate('Companies', { cityId: selectedCity?._id });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <BlurBlob
        size={220}
        color={colors.tealBlobSoft}
        blur={55}
        style={styles.blobTopRight}
      />
      <BlurBlob
        size={180}
        color={colors.orangeBlobSoft}
        blur={55}
        style={styles.blobBottomLeft}
      />

      <View
        style={[
          styles.appbar,
          {
            paddingTop: Math.max(insets.top, 8),
            height: 60 + Math.max(insets.top, 8),
          },
        ]}
      >
        <Logo size={22} align="left" />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.welcomePill}>
          <View style={styles.welcomeDot} />
          <Text style={styles.welcomePillText}>{st('welcomePill')}</Text>
        </View>

        <Text style={styles.headline}>
          {/* "Abi Azubi" in the title is shown in the brand colours */}
          {st('startTitle')
            .split(/(Abi Azubi)/)
            .map((part, i) =>
              part === 'Abi Azubi' ? (
                <Text key={i}>
                  <Text style={styles.headlineOrange}>Abi </Text>
                  <Text style={styles.headlineTeal}>Azubi</Text>
                </Text>
              ) : (
                part
              ),
            )}
        </Text>

        <LinearGradient
          colors={[colors.orange, colors.teal]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.accentBar}
        />

        <Text style={styles.body}>{st('startBody')}</Text>

        <View style={[styles.heroCard, shadows.elev]}>
          <LinearGradient
            colors={[colors.teal, colors.orange]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.heroCardStripe}
          />

          <View style={styles.heroCardInner}>
            <View style={styles.heroHeaderRow}>
              <LinearGradient
                colors={[colors.teal, colors.tealDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.heroIconTile, shadows.glowTeal]}
              >
                <Icon name="location" size={24} color={colors.white} />
              </LinearGradient>
              <View style={styles.heroHeaderTexts}>
                <Text style={styles.heroCardTitle}>{st('startCardTitle')}</Text>
                <Text style={styles.heroCardSub}>{st('startCardSub')}</Text>
              </View>
            </View>

            <PressableScale
              onPress={() => setPickerOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={t('selectCityAZ')}
              style={({ pressed }) => [
                styles.cityInput,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Icon name="search" size={22} color={colors.teal} />
              <Text
                style={[
                  styles.cityInputText,
                  selectedCity && styles.cityInputTextSelected,
                ]}
                numberOfLines={1}
              >
                {selectedCity ? selectedCity.name : t('selectCityAZ')}
              </Text>
              <Icon name="chevron" size={22} color={colors.n500} />
            </PressableScale>

            <Button
              label={st('startSearchBtn')}
              variant="primary"
              onPress={handleStartSearch}
              rightIcon={<Icon name="arrow" size={20} color={colors.white} />}
              style={styles.searchBtn}
              textStyle={styles.searchBtnText}
            />
          </View>
        </View>
      </ScrollView>

      <CityPickerModal
        visible={pickerOpen}
        cities={cities}
        selectedCityId={selectedCity?._id ?? null}
        allowAll
        onSelect={city => {
          setSelectedCity(city);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    position: 'relative',
    overflow: 'hidden',
  },
  blobTopRight: {
    top: 120,
    right: -60,
  },
  blobBottomLeft: {
    bottom: 150,
    left: -60,
  },
  appbar: {
    paddingHorizontal: 20,
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderBottomWidth: 1,
    borderBottomColor: colors.n100,
    zIndex: 3,
  },
  scroll: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  welcomePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: colors.tealBadgeBg,
    borderWidth: 1,
    borderColor: colors.tealBorderSubtle,
  },
  welcomeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.orange,
  },
  welcomePillText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 2,
    color: colors.teal,
  },
  headline: {
    fontFamily: fonts.extraBold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.5,
    color: colors.n900,
    marginTop: 16,
  },
  headlineOrange: {
    color: colors.orange,
  },
  headlineTeal: {
    color: colors.teal,
  },
  accentBar: {
    width: 72,
    height: 5,
    borderRadius: radii.pill,
    marginVertical: 18,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 23,
    color: colors.n600,
  },
  heroCard: {
    marginTop: 22,
    backgroundColor: colors.whiteCardGlass,
    borderRadius: radii.sheet,
    borderWidth: 1,
    borderColor: colors.tealBorderLight,
    overflow: 'hidden',
  },
  heroCardStripe: {
    height: 6,
  },
  heroCardInner: {
    padding: 20,
    gap: 16,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  heroIconTile: {
    width: 52,
    height: 52,
    borderRadius: radii.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  heroHeaderTexts: {
    flex: 1,
  },
  heroCardTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 21,
    color: colors.n900,
  },
  heroCardSub: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.n500,
    marginTop: 3,
  },
  cityInput: {
    height: 56,
    borderRadius: radii.xxl,
    backgroundColor: colors.n50,
    borderWidth: 1,
    borderColor: colors.n200,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cityInputText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.n400,
  },
  cityInputTextSelected: {
    color: colors.n900,
    fontFamily: fonts.medium,
  },
  searchBtn: {
    borderRadius: radii.xxl,
  },
  searchBtnText: {
    letterSpacing: 1,
  },
});
