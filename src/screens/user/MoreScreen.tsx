import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../auth/AuthContext';
import { Icon, IconName } from '../../components/Icon';
import { Logo } from '../../components/Logo';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { BlurBlob } from '../../components/BlurBlob';
import { GradientView } from '../../components/GradientView';
import { colors, fonts, radii, shadows } from '../../theme/tokens';
import { PressableScale } from '../../components/motion';

interface MoreScreenProps {
  showLogout?: boolean;
}

export function MoreScreen({ showLogout = false }: MoreScreenProps) {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const { logout, isAuthenticated } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const rows: Array<{ label: string; icon: IconName; onPress: () => void }> = [
    {
      label: t('contact'),
      icon: 'chat',
      onPress: () => navigation.navigate('Contact'),
    },
    {
      label: t('pricing'),
      icon: 'searchLeft',
      onPress: () => navigation.navigate('Pricing'),
    },
    {
      label: t('privacyTerms'),
      icon: 'document',
      onPress: () => navigation.navigate('Legal', { slug: 'privacy' }),
    },
    {
      label: t('imprint'),
      icon: 'business',
      onPress: () => navigation.navigate('Legal', { slug: 'imprint' }),
    },
  ];

  const openEmployerArea = () => {
    if (isAuthenticated) {
      navigation.reset({ index: 0, routes: [{ name: 'EmployerTabs' }] });
    } else {
      navigation.navigate('EmployerLogin');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'UserTabs' }] });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 12) + 8 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>{t('moreTitle')}</Text>

        <GradientView
          colors={[colors.teal, colors.tealDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.teaser}
        >
          <BlurBlob
            size={160}
            color={colors.orangeBlobHero}
            blur={55}
            style={styles.teaserBlob}
          />
          <Text style={styles.teaserTitle}>{t('teaserTitle')}</Text>
          <Text style={styles.teaserBody}>{t('teaserBody')}</Text>
          <PressableScale
            onPress={() => navigation.navigate('Pricing')}
            style={({ pressed }) => [
              styles.teaserBtn,
              pressed && { opacity: 0.88 },
            ]}
          >
            <Text style={styles.teaserBtnText}>{t('viewPricing')}</Text>
            <Icon name="arrow" size={16} color={colors.white} />
          </PressableScale>
        </GradientView>

        <View style={[styles.menuCard, shadows.card]}>
          {rows.map(row => {
            return (
              <PressableScale
                key={row.label}
                onPress={row.onPress}
                style={({ pressed }) => [
                  styles.menuItem,
                  styles.menuItemBorder,
                  pressed && { opacity: 0.72 },
                ]}
              >
                <View style={styles.tile}>
                  <Icon name={row.icon} size={20} color={colors.teal} />
                </View>
                <Text style={styles.menuText}>{row.label}</Text>
                <View style={styles.chevWrap}>
                  <Icon name="chevR" size={20} color={colors.n400} />
                </View>
              </PressableScale>
            );
          })}

          {!showLogout ? (
            <PressableScale
              onPress={openEmployerArea}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.menuItem,
                pressed && { opacity: 0.72 },
              ]}
            >
              <View style={[styles.tile, styles.tileOrange]}>
                <Icon name="lock" size={20} color={colors.orange} />
              </View>
              <Text style={styles.menuText}>{t('employerLoginTitle')}</Text>
              <View style={styles.chevWrap}>
                <Icon name="chevR" size={20} color={colors.n400} />
              </View>
            </PressableScale>
          ) : null}

          {showLogout ? (
            <PressableScale
              onPress={handleLogout}
              style={({ pressed }) => [
                styles.menuItem,
                pressed && { opacity: 0.72 },
              ]}
            >
              <View style={[styles.tile, styles.tileDanger]}>
                <Icon name="logout" size={20} color={colors.danger} />
              </View>
              <Text style={[styles.menuText, styles.logoutText]}>
                {t('logout')}
              </Text>
              <Icon name="chevR" size={20} color={colors.n400} />
            </PressableScale>
          ) : null}
        </View>

        <View style={styles.footer}>
          <Logo size={18} />
          <Text style={styles.copyright}>{t('copyright')}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  pageTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 26,
    letterSpacing: -0.3,
    color: colors.n900,
    paddingHorizontal: 4,
  },
  teaser: {
    marginTop: 16,
    borderRadius: radii.role,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  teaserBlob: {
    right: -50,
    top: -50,
  },
  teaserTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.white,
  },
  teaserBody: {
    fontFamily: fonts.regular,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.whiteSoft,
    marginTop: 4,
  },
  teaserBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    backgroundColor: colors.orange,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: radii.md,
  },
  teaserBtnText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.white,
  },
  menuCard: {
    marginTop: 16,
    backgroundColor: colors.white,
    borderRadius: radii.card,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.n100,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: radii.lg,
    backgroundColor: colors.tealTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileOrange: {
    backgroundColor: colors.orangeTint,
  },
  tileDanger: {
    backgroundColor: colors.dangerTint,
  },
  menuText: {
    flex: 1,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.n800,
  },
  logoutText: {
    color: colors.danger,
  },
  chevWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    alignItems: 'center',
    marginTop: 28,
  },
  copyright: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.n400,
    marginTop: 8,
  },
});
