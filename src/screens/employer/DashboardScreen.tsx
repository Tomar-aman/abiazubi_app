import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMyCompany } from '../../api/employer';
import { useAuth } from '../../auth/AuthContext';
import { CompanyLogo } from '../../components/CompanyLogo';
import { Icon } from '../../components/Icon';
import { ErrorState } from '../../components/States';
import { TealHeader } from '../../components/TealHeader';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { colors, fonts, radii, shadows } from '../../theme/tokens';
import { PressableScale } from '../../components/motion';

export function DashboardScreen() {
  const { t } = useT();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, logout } = useAuth();
  const companyQuery = useMyCompany();

  const companyName = companyQuery.data?.name || user?.company?.name || '';
  const companyLogo =
    companyQuery.data?.logo?.url ?? user?.company?.logo?.url ?? null;

  const handleLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'UserTabs' }] });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={companyQuery.isRefetching}
            onRefresh={() => {
              companyQuery.refetch();
            }}
            tintColor={colors.teal}
            colors={[colors.teal]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <TealHeader paddingBottom={28} contentStyle={styles.headerRow}>
          <CompanyLogo
            name={companyName || 'UniRegional'}
            logoUrl={companyLogo}
            size={48}
            radius={10}
            borderless
          />
          <View style={styles.welcomeCol}>
            <Text style={styles.welcomeLabel}>{t('welcomeBack')}</Text>
            <Text style={styles.companyTitle} numberOfLines={2}>
              {companyName}
            </Text>
          </View>
          <PressableScale
            onPress={handleLogout}
            accessibilityRole="button"
            accessibilityLabel={t('logout')}
            hitSlop={6}
            style={({ pressed }) => [
              styles.logoutBtn,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Icon name="logout" size={20} color={colors.white} />
          </PressableScale>
        </TealHeader>

        <View style={styles.content}>
          {companyQuery.isError ? (
            <ErrorState onRetry={() => companyQuery.refetch()} />
          ) : null}

          <Text style={styles.sec}>{t('management')}</Text>

          <View style={[styles.card, shadows.card]}>
            <PressableScale
              onPress={() => navigation.navigate('EditCompany')}
              style={({ pressed }) => [
                styles.menuItem,
                styles.menuBorder,
                pressed && { opacity: 0.72 },
              ]}
            >
              <View style={[styles.tile, { backgroundColor: colors.tealTint }]}>
                <Icon name="business" size={20} color={colors.teal} />
              </View>
              <View style={styles.menuBody}>
                <Text style={styles.menuTitle}>{t('myCompany')}</Text>
                <Text style={styles.menuSub}>{t('editCompanyProfile')}</Text>
              </View>
              <Icon name="edit" size={20} color={colors.teal} />
            </PressableScale>

            <PressableScale
              onPress={() => navigation.navigate('ManageJobs')}
              style={({ pressed }) => [
                styles.menuItem,
                styles.menuBorder,
                pressed && { opacity: 0.72 },
              ]}
            >
              <View
                style={[styles.tile, { backgroundColor: colors.violetTint }]}
              >
                <Icon name="work" size={20} color={colors.violet} />
              </View>
              <View style={styles.menuBody}>
                <Text style={styles.menuTitle}>{t('manageJobs')}</Text>
                <Text style={styles.menuSub}>{t('maintainJobPostings')}</Text>
              </View>
              <Icon name="chevR" size={20} color={colors.n400} />
            </PressableScale>

            <PressableScale
              onPress={() => navigation.navigate('MyProfile')}
              style={({ pressed }) => [
                styles.menuItem,
                pressed && { opacity: 0.72 },
              ]}
            >
              <View style={[styles.tile, { backgroundColor: colors.wordTint }]}>
                <Icon name="person" size={20} color={colors.wordBlue} />
              </View>
              <View style={styles.menuBody}>
                <Text style={styles.menuTitle}>{t('myProfile')}</Text>
                <Text style={styles.menuSub}>{t('emailAndPassword')}</Text>
              </View>
              <Icon name="chevR" size={20} color={colors.n400} />
            </PressableScale>
          </View>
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
  scrollContent: {
    paddingBottom: 28,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
  },
  welcomeCol: {
    flex: 1,
    minWidth: 0,
  },
  welcomeLabel: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.whiteSoft,
  },
  companyTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 20,
    lineHeight: 25,
    color: colors.white,
  },
  logoutBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  sec: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.n800,
    marginTop: 8,
    marginBottom: 12,
  },
  card: {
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
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.n100,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBody: {
    flex: 1,
    minWidth: 0,
  },
  menuTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.n800,
  },
  menuSub: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.n500,
    marginTop: 1,
  },
});
