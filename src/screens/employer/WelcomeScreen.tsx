import React from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Logo } from '../../components/Logo';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { useAppData } from '../../store/AppDataContext';
import { BlurBlob } from '../../components/BlurBlob';
import { colors, fonts, radii, shadows } from '../../theme/tokens';
import { PressableScale } from '../../components/motion';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const { markWelcomeSeen } = useAppData();

  const handleExplore = async () => {
    await markWelcomeSeen();
    navigation.reset({ index: 0, routes: [{ name: 'UserTabs' }] });
  };

  const handleLogin = async () => {
    await markWelcomeSeen();
    navigation.navigate('EmployerLogin');
  };

  return (
    <LinearGradient
      colors={[colors.teal, colors.tealDark]}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={styles.root}
    >
      <StatusBar barStyle="light-content" />
      <BlurBlob
        size={260}
        color={colors.orangeBlobStrong}
        blur={55}
        style={styles.blobTop}
      />
      <BlurBlob
        size={220}
        color={colors.whiteBlobSoft}
        blur={55}
        style={styles.blobMid}
      />

      <View
        style={[
          styles.inner,
          {
            paddingTop: Math.max(insets.top, 20) + 20,
            paddingBottom: Math.max(insets.bottom, 16) + 16,
          },
        ]}
      >
        <View style={[styles.logoCard, shadows.elev]}>
          <Logo size={30} />
          <Text style={styles.tagline}>{t('splashTagline')}</Text>
        </View>

        <View style={[styles.centerCard, shadows.dialog]}>
          <LinearGradient
            colors={[colors.orange, colors.orangeDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.circle, shadows.glowOrange]}
          >
            <Icon name="search" size={44} color={colors.white} />
          </LinearGradient>

          <Text style={styles.title}>{t('continueAsUser')}</Text>
          <Text style={styles.subtitle}>{t('continueAsUserSub')}</Text>

          <Button
            label={t('exploreNow')}
            variant="primary"
            onPress={handleExplore}
            rightIcon={<Icon name="arrow" size={20} color={colors.white} />}
            style={styles.exploreBtn}
          />
        </View>

        <PressableScale
          onPress={handleLogin}
          hitSlop={10}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.employerLinkRow,
            pressed && { opacity: 0.8 },
          ]}
        >
          <Icon name="person" size={18} color={colors.whiteMuted} />
          <Text style={styles.employerPrompt}>{t('areYouEmployer')}</Text>
          <Text style={styles.employerAction}>{t('loginHere')}</Text>
        </PressableScale>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  tagline: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.n800,
  },
  root: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  blobTop: {
    top: -60,
    right: -80,
  },
  blobMid: {
    top: 330,
    left: -90,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    zIndex: 2,
  },
  logoCard: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderRadius: 22,
    paddingTop: 18,
    paddingHorizontal: 22,
    paddingBottom: 14,
    alignItems: 'center',
    gap: 6,
  },
  centerCard: {
    backgroundColor: colors.white,
    borderRadius: radii.splashCard,
    paddingTop: 30,
    paddingHorizontal: 24,
    paddingBottom: 24,
    alignItems: 'center',
  },
  circle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 24,
    letterSpacing: -0.3,
    color: colors.n900,
    marginTop: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.n500,
    marginTop: 8,
    textAlign: 'center',
  },
  exploreBtn: {
    width: '100%',
    marginTop: 22,
  },
  employerLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
  },
  employerPrompt: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.whiteMuted,
  },
  employerAction: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.white,
    textDecorationLine: 'underline',
  },
});
