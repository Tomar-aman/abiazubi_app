import React, { useEffect, useRef } from 'react';
import { Animated, StatusBar, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../auth/AuthContext';
import { Logo } from '../components/Logo';
import type { RootStackParamList } from '../navigation/types';
import { useAppData } from '../store/AppDataContext';
import { BlurBlob } from '../components/BlurBlob';
import { colors, radii, shadows } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { hydrated, welcomeSeen } = useAppData();
  const { hydrating, isAuthenticated } = useAuth();
  const mountTimeRef = useRef(Date.now());
  const navigatedRef = useRef(false);
  const intro = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(intro, {
      toValue: 1,
      useNativeDriver: true,
      damping: 14,
      stiffness: 140,
      mass: 0.9,
    }).start();
  }, [intro]);

  useEffect(() => {
    if (!hydrated || hydrating || navigatedRef.current) {
      return;
    }

    const elapsed = Date.now() - mountTimeRef.current;
    const delay = Math.max(0, 900 - elapsed);

    const timer = setTimeout(() => {
      if (navigatedRef.current) {
        return;
      }
      navigatedRef.current = true;
      if (!welcomeSeen) {
        navigation.replace('Welcome');
      } else if (isAuthenticated) {
        navigation.replace('EmployerTabs');
      } else {
        navigation.replace('UserTabs');
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [hydrated, hydrating, welcomeSeen, isAuthenticated, navigation]);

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
        style={styles.blobBottom}
      />

      <View style={[styles.center, { paddingBottom: insets.bottom + 24 }]}>
        <Animated.View
          style={[
            styles.card,
            shadows.dialog,
            {
              opacity: intro.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 1],
                extrapolate: 'clamp',
              }),
              transform: [
                {
                  scale: intro.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.85, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <Logo size={38} />
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  blobTop: {
    top: -60,
    right: -80,
  },
  blobBottom: {
    bottom: 80,
    left: -90,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.splashCard,
    paddingTop: 30,
    paddingHorizontal: 30,
    paddingBottom: 30,
    alignItems: 'center',
  },
});
