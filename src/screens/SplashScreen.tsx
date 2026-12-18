import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../auth/AuthContext';
import { Logo } from '../components/Logo';
import { useT } from '../i18n';
import type { RootStackParamList } from '../navigation/types';
import { useAppData } from '../store/AppDataContext';
import { motion } from '../components/motion';
import { BlurBlob } from '../components/BlurBlob';
import { colors, fonts, radii, shadows } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const { hydrated, welcomeSeen } = useAppData();
  const { hydrating, isAuthenticated } = useAuth();
  const mountTimeRef = useRef(Date.now());
  const navigatedRef = useRef(false);
  const intro = useRef(new Animated.Value(0)).current;
  const sub = useRef(new Animated.Value(0)).current;
  const dots = useRef([0, 1, 2].map(() => new Animated.Value(0.4))).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(intro, {
        toValue: 1,
        useNativeDriver: true,
        damping: 14,
        stiffness: 140,
        mass: 0.9,
      }),
    ]).start();
    Animated.timing(sub, {
      toValue: 1,
      duration: 420,
      delay: 220,
      easing: motion.easeOut,
      useNativeDriver: true,
    }).start();
    const loop = Animated.loop(
      Animated.stagger(
        160,
        dots.map(d =>
          Animated.sequence([
            Animated.timing(d, {
              toValue: 1,
              duration: 320,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.timing(d, {
              toValue: 0.4,
              duration: 320,
              easing: Easing.in(Easing.quad),
              useNativeDriver: true,
            }),
          ]),
        ),
      ),
    );
    loop.start();
    return () => loop.stop();
  }, [intro, sub, dots]);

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
        color={colors.violetBlobStrong}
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
          <Text style={styles.tagline}>{t('splashTagline')}</Text>
        </Animated.View>

        <Animated.Text
          style={[
            styles.sub,
            {
              opacity: sub,
              transform: [
                {
                  translateY: sub.interpolate({
                    inputRange: [0, 1],
                    outputRange: [10, 0],
                  }),
                },
              ],
            },
          ]}
        >
          {t('splashSub1')}
          {'\n'}
          {t('splashSub2')}
        </Animated.Text>

        <View style={styles.dots}>
          {[colors.violet, colors.whiteFaint, colors.whiteSubtle].map(
            (c, i) => (
              <Animated.View
                key={c}
                style={[
                  styles.dot,
                  {
                    backgroundColor: c,
                    opacity: dots[i],
                    transform: [
                      {
                        scale: dots[i].interpolate({
                          inputRange: [0.4, 1],
                          outputRange: [0.85, 1.15],
                        }),
                      },
                    ],
                  },
                ]}
              />
            ),
          )}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  tagline: {
    fontFamily: fonts.medium,
    fontSize: 15,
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
    paddingBottom: 24,
    alignItems: 'center',
    gap: 10,
  },
  sub: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: colors.whiteSoft,
    textAlign: 'center',
    marginTop: 34,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 28,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
