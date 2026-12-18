import React, { useEffect } from 'react';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../auth/AuthContext';
import { CustomTabBar } from '../components/CustomTabBar';
import type { IconName } from '../components/Icon';
import { useT } from '../i18n';
import { SplashScreen } from '../screens/SplashScreen';
import { CompanyPreviewScreen } from '../screens/employer/CompanyPreviewScreen';
import { DashboardScreen } from '../screens/employer/DashboardScreen';
import { EditCompanyScreen } from '../screens/employer/EditCompanyScreen';
import { EditJobScreen } from '../screens/employer/EditJobScreen';
import { JobPreviewScreen } from '../screens/employer/JobPreviewScreen';
import { LoginScreen } from '../screens/employer/LoginScreen';
import { ManageJobsScreen } from '../screens/employer/ManageJobsScreen';
import { ProfileScreen } from '../screens/employer/ProfileScreen';
import { WelcomeScreen } from '../screens/employer/WelcomeScreen';
import { CompaniesScreen } from '../screens/user/CompaniesScreen';
import { CompanyDetailScreen } from '../screens/user/CompanyDetailScreen';
import { ContactScreen } from '../screens/user/ContactScreen';
import { LegalScreen } from '../screens/user/LegalScreen';
import { PricingScreen } from '../screens/user/PricingScreen';
import { FavouritesScreen } from '../screens/user/FavouritesScreen';
import { JobDetailScreen } from '../screens/user/JobDetailScreen';
import { JobsScreen } from '../screens/user/JobsScreen';
import { MoreScreen } from '../screens/user/MoreScreen';
import { StartScreen } from '../screens/user/StartScreen';
import type {
  EmployerTabParamList,
  RootStackParamList,
  UserTabParamList,
} from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const Stack = createNativeStackNavigator<RootStackParamList>();
const UserTab = createBottomTabNavigator<UserTabParamList>();
const EmployerTab = createBottomTabNavigator<EmployerTabParamList>();

const STACK_OPTIONS = {
  headerShown: false,
  animation: 'slide_from_right',
  animationDuration: 320,
  gestureEnabled: true,
  fullScreenGestureEnabled: true,
} as const;

const FADE = { animation: 'fade', animationDuration: 280 } as const;

const TAB_OPTIONS = { headerShown: false, animation: 'shift' } as const;

const USER_TAB_ICONS: Record<string, { active: IconName; inactive: IconName }> =
  {
    Start: { active: 'home', inactive: 'home' },
    Companies: { active: 'business', inactive: 'business' },
    Jobs: { active: 'work', inactive: 'work' },
    Favourites: { active: 'favorite', inactive: 'favB' },
    More: { active: 'more', inactive: 'more' },
  };

const EMPLOYER_TAB_ICONS: Record<
  string,
  { active: IconName; inactive: IconName }
> = {
  Dashboard: { active: 'dashboard', inactive: 'dashboard' },
  EmployerCompanyTab: { active: 'business', inactive: 'business' },
  EmployerJobsTab: { active: 'work', inactive: 'work' },
  EmployerMoreTab: { active: 'more', inactive: 'more' },
};

function UserTabBar(props: BottomTabBarProps) {
  return <CustomTabBar {...props} iconMap={USER_TAB_ICONS} />;
}

function EmployerTabBar(props: BottomTabBarProps) {
  return <CustomTabBar {...props} iconMap={EMPLOYER_TAB_ICONS} />;
}

function UserTabs() {
  const { t } = useT();
  return (
    <UserTab.Navigator tabBar={UserTabBar} screenOptions={TAB_OPTIONS}>
      <UserTab.Screen
        name="Start"
        component={StartScreen}
        options={{ tabBarLabel: t('tabStart') }}
      />
      <UserTab.Screen
        name="Companies"
        component={CompaniesScreen}
        options={{ tabBarLabel: t('tabCompanies') }}
      />
      <UserTab.Screen
        name="Jobs"
        component={JobsScreen}
        options={{ tabBarLabel: t('tabJobs') }}
      />
      <UserTab.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ tabBarLabel: t('tabFavorites') }}
      />
      <UserTab.Screen name="More" options={{ tabBarLabel: t('tabMore') }}>
        {() => <MoreScreen showLogout={false} />}
      </UserTab.Screen>
    </UserTab.Navigator>
  );
}

/**
 * Employer tabs: "Unternehmen" and "Jobs" show the public lists (same as the user area),
 * so employers see what everybody sees. Editing stays on the dashboard
 * ("Mein Unternehmen" → EditCompany, "Jobs verwalten" → ManageJobs).
 */
function EmployerTabs() {
  const { t } = useT();
  return (
    <EmployerTab.Navigator tabBar={EmployerTabBar} screenOptions={TAB_OPTIONS}>
      <EmployerTab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ tabBarLabel: t('tabDashboard') }}
      />
      <EmployerTab.Screen
        name="EmployerCompanyTab"
        component={CompaniesScreen}
        options={{ tabBarLabel: t('tabCompanies') }}
      />
      <EmployerTab.Screen
        name="EmployerJobsTab"
        component={JobsScreen}
        options={{ tabBarLabel: t('tabJobs') }}
      />
      <EmployerTab.Screen
        name="EmployerMoreTab"
        options={{ tabBarLabel: t('tabMore') }}
      >
        {() => <MoreScreen showLogout />}
      </EmployerTab.Screen>
    </EmployerTab.Navigator>
  );
}

export function RootNavigator() {
  const { registerUnauthorizedListener } = useAuth();

  useEffect(() => {
    registerUnauthorizedListener(() => {
      if (navigationRef.isReady()) {
        navigationRef.reset({
          index: 0,
          routes: [{ name: 'EmployerLogin' }],
        });
      }
    });
    return () => registerUnauthorizedListener(null);
  }, [registerUnauthorizedListener]);

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator initialRouteName="Splash" screenOptions={STACK_OPTIONS}>
        <Stack.Screen name="Splash" options={FADE} component={SplashScreen} />
        <Stack.Screen name="Welcome" options={FADE} component={WelcomeScreen} />
        <Stack.Screen name="UserTabs" options={FADE} component={UserTabs} />
        <Stack.Screen name="CompanyDetail" component={CompanyDetailScreen} />
        <Stack.Screen name="JobDetail" component={JobDetailScreen} />
        <Stack.Screen name="EmployerLogin" component={LoginScreen} />
        <Stack.Screen
          name="EmployerTabs"
          options={FADE}
          component={EmployerTabs}
        />
        <Stack.Screen name="EditCompany" component={EditCompanyScreen} />
        <Stack.Screen name="CompanyPreview" component={CompanyPreviewScreen} />
        <Stack.Screen name="ManageJobs" component={ManageJobsScreen} />
        <Stack.Screen name="EditJob" component={EditJobScreen} />
        <Stack.Screen name="JobPreview" component={JobPreviewScreen} />
        <Stack.Screen name="MyProfile" component={ProfileScreen} />
        <Stack.Screen name="Contact" component={ContactScreen} />
        <Stack.Screen name="Pricing" component={PricingScreen} />
        <Stack.Screen name="Legal" component={LegalScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
