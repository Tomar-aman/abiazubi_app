import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ApiError } from '../../api/client';
import { forgotPassword } from '../../api/employer';
import { NotAllowedInAppError, useAuth } from '../../auth/AuthContext';
import { Button } from '../../components/Button';
import { FormField } from '../../components/FormComponents';
import { Icon } from '../../components/Icon';
import { Logo } from '../../components/Logo';
import { TealHeader } from '../../components/TealHeader';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { colors, fonts, radii, shadows } from '../../theme/tokens';
import { isValidEmail } from '../../utils/format';
import { AnimatedModal, PressableScale } from '../../components/motion';

type Props = NativeStackScreenProps<RootStackParamList, 'EmployerLogin'>;

export function LoginScreen({ navigation }: Props) {
  const { t } = useT();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [stayLoggedIn, setStayLoggedIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotError, setForgotError] = useState('');

  const goUserArea = () => {
    navigation.reset({ index: 0, routes: [{ name: 'UserTabs' }] });
  };

  const handleLogin = async () => {
    setErrorMsg('');
    if (!email.trim() || !isValidEmail(email)) {
      setErrorMsg(t('invalidEmailError'));
      return;
    }
    if (!password) {
      setErrorMsg(t('requiredFieldError'));
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password, stayLoggedIn);
      navigation.reset({ index: 0, routes: [{ name: 'EmployerTabs' }] });
    } catch (err) {
      if (err instanceof NotAllowedInAppError) {
        setErrorMsg(t('notAllowedInApp'));
      } else if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(t('somethingWrong'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async () => {
    setForgotError('');
    if (!forgotEmail.trim() || !isValidEmail(forgotEmail)) {
      setForgotError(t('invalidEmailError'));
      return;
    }
    setForgotLoading(true);
    try {
      await forgotPassword(forgotEmail.trim());
      setForgotSent(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setForgotError(err.message);
      } else {
        setForgotError(t('somethingWrong'));
      }
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TealHeader paddingBottom={76}>
          <PressableScale
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                goUserArea();
              }
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.backBtn,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Icon name="back" size={18} color={colors.white} />
            <Text style={styles.backText}>{t('back')}</Text>
          </PressableScale>

          <View style={styles.headCenter}>
            <View style={styles.logoBadge}>
              <Logo size={22} />
            </View>
            <Text style={styles.headTitle}>{t('employerLoginTitle')}</Text>
            <Text style={styles.headSub}>{t('employerLoginSub')}</Text>
          </View>
        </TealHeader>

        <View style={[styles.card, shadows.float]}>
          <FormField
            label={t('email')}
            leadIcon="email"
            value={email}
            onChangeText={setEmail}
            placeholder={t('emailPlaceholder')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <FormField
            label={t('password')}
            leadIcon="lock"
            trailIcon="visibility"
            onTrailPress={() => setShowPassword(p => !p)}
            value={password}
            onChangeText={setPassword}
            placeholder={t('passwordPlaceholder')}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />

          <View style={styles.optionsRow}>
            <PressableScale
              onPress={() => setStayLoggedIn(p => !p)}
              hitSlop={6}
              style={styles.checkRow}
            >
              <View
                style={[styles.checkbox, stayLoggedIn && styles.checkboxOn]}
              >
                {stayLoggedIn ? (
                  <Icon name="check" size={15} color={colors.white} />
                ) : null}
              </View>
              <Text style={styles.checkLabel}>{t('rememberMe')}</Text>
            </PressableScale>

            <PressableScale
              onPress={() => {
                setForgotEmail(email.trim());
                setForgotSent(false);
                setForgotError('');
                setForgotOpen(true);
              }}
              hitSlop={6}
            >
              <Text style={styles.forgotLink}>{t('forgotPassword')}</Text>
            </PressableScale>
          </View>

          {errorMsg ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{errorMsg}</Text>
            </View>
          ) : null}

          <Button
            label={t('login')}
            variant="primary"
            loading={loading}
            onPress={handleLogin}
            rightIcon={<Icon name="arrow" size={20} color={colors.white} />}
          />
        </View>

        <PressableScale onPress={goUserArea} style={styles.footerLinkRow}>
          <Text style={styles.footerPrompt}>
            {t('notEmployer')}{' '}
            <Text style={styles.footerLink}>{t('continueAsUser')}</Text>
          </Text>
        </PressableScale>
      </ScrollView>

      <AnimatedModal
        visible={forgotOpen}
        variant="dialog"
        overlayStyle={styles.modalOverlay}
        onRequestClose={() => setForgotOpen(false)}
      >
        <View style={[styles.modalCard, shadows.dialog]}>
          <Text style={styles.modalTitle}>{t('forgotPasswordTitle')}</Text>
          <Text style={styles.modalBody}>
            {forgotSent ? t('forgotPasswordSent') : t('forgotPasswordBody')}
          </Text>

          {!forgotSent ? (
            <FormField
              label={t('email')}
              leadIcon="email"
              value={forgotEmail}
              onChangeText={setForgotEmail}
              placeholder={t('emailPlaceholder')}
              keyboardType="email-address"
              autoCapitalize="none"
              error={forgotError}
              containerStyle={styles.modalField}
            />
          ) : null}

          <View style={styles.modalBtns}>
            <Button
              label={forgotSent ? t('ok') : t('cancel')}
              variant={forgotSent ? 'primary' : 'neutral'}
              onPress={() => setForgotOpen(false)}
              style={styles.modalBtn}
            />
            {!forgotSent ? (
              <Button
                label={t('sendLink')}
                variant="primary"
                loading={forgotLoading}
                onPress={handleForgotSubmit}
                style={styles.modalBtn}
              />
            ) : null}
          </View>
        </View>
      </AnimatedModal>
    </KeyboardAvoidingView>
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
    paddingBottom: 32,
  },
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.glassSubtle,
    paddingVertical: 7,
    paddingRight: 14,
    paddingLeft: 10,
    borderRadius: radii.md,
  },
  backText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.white,
  },
  headCenter: {
    alignItems: 'center',
    marginTop: 22,
  },
  logoBadge: {
    backgroundColor: colors.white,
    borderRadius: radii.xxl,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  headTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 25,
    color: colors.white,
    marginTop: 16,
    textAlign: 'center',
  },
  headSub: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.whiteSoft,
    marginTop: 8,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    marginTop: -52,
    marginHorizontal: 16,
    padding: 20,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 18,
    gap: 8,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 32,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.n300,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  checkboxOn: {
    backgroundColor: colors.violet,
    borderColor: colors.violet,
  },
  checkLabel: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.n600,
  },
  forgotLink: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.teal,
  },
  errorBanner: {
    backgroundColor: colors.dangerTint,
    borderRadius: radii.xl,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  errorBannerText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.danger,
    textAlign: 'center',
  },
  footerLinkRow: {
    marginTop: 22,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  footerPrompt: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.n600,
  },
  footerLink: {
    fontFamily: fonts.bold,
    color: colors.teal,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: radii.sheet,
    padding: 22,
  },
  modalTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 19,
    color: colors.n900,
  },
  modalBody: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.n600,
    marginTop: 8,
    marginBottom: 14,
  },
  modalField: {
    marginBottom: 8,
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalBtn: {
    flex: 1,
    height: 48,
  },
});
