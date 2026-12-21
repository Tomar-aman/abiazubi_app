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
import { ApiError, extractFieldErrors } from '../../api/client';
import { submitContact, useContactPage } from '../../api/public';
import { Button } from '../../components/Button';
import { ContactInfoBox } from '../../components/ContactInfoBox';
import { FormField } from '../../components/FormComponents';
import { Icon } from '../../components/Icon';
import { RichTextView } from '../../components/RichTextView';
import { DetailSkeleton, ErrorState } from '../../components/States';
import { PageHero } from '../../components/PageHero';
import { useToast } from '../../components/Toast';
import { FadeInView, PressableScale } from '../../components/motion';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { colors, fonts, radii, shadows } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Contact'>;

type Field = 'company' | 'email' | 'phone' | 'description';
const EMPTY: Record<Field, string> = {
  company: '',
  email: '',
  phone: '',
  description: '',
};

const SMALL_TEXT = { fontSize: 11.5, lineHeight: 17, color: colors.n500 };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+()/\-. ]{3,40}$/;

export function ContactScreen({ navigation }: Props) {
  const { t } = useT();
  const { showToast } = useToast();
  const page = useContactPage();

  const [values, setValues] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (key: Field) => (text: string) => {
    setValues(v => ({ ...v, [key]: text }));
    if (errors[key]) {
      setErrors(e => ({ ...e, [key]: '' }));
    }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!values.company.trim()) {
      e.company = t('requiredFieldError');
    }
    if (!values.email.trim()) {
      e.email = t('requiredFieldError');
    } else if (!EMAIL_RE.test(values.email.trim())) {
      e.email = t('invalidEmailError');
    }
    if (!values.phone.trim()) {
      e.phone = t('requiredFieldError');
    } else if (!PHONE_RE.test(values.phone.trim())) {
      e.phone = t('contactInvalidPhone');
    }
    if (!consent) {
      e.consent = t('contactConsentRequired');
    }
    return e;
  };

  const handleSend = async () => {
    const e = validate();
    setErrors(e);
    if (Object.values(e).some(Boolean)) {
      return;
    }
    setSending(true);
    try {
      await submitContact({
        company: values.company.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        description: values.description.trim(),
        consent: true,
      });
      setSent(true);
      setValues(EMPTY);
      setConsent(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        showToast(t('contactTooMany'), 'error');
      } else if (err instanceof ApiError && err.details.length) {
        setErrors(extractFieldErrors(err));
      } else {
        showToast(t('somethingWrong'), 'error');
      }
    } finally {
      setSending(false);
    }
  };

  const data = page.data;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <PageHero
          title={data?.heading || t('contact')}
          descriptionHtml={data?.description}
          onBack={() => navigation.goBack()}
        />

        <View style={styles.body}>
          {page.isLoading ? (
            <DetailSkeleton />
          ) : page.isError ? (
            <ErrorState onRetry={() => page.refetch()} />
          ) : (
            <>
              {data ? <ContactInfoBox page={data} /> : null}

              {/* form */}
              <View style={[styles.card, shadows.card]}>
                {sent ? (
                  <FadeInView style={styles.success}>
                    <View style={styles.successIcon}>
                      <Icon name="check" size={30} color={colors.white} />
                    </View>
                    <Text style={styles.successTitle}>
                      {t('contactSuccessTitle')}
                    </Text>
                    <Text style={styles.successBody}>
                      {t('contactSuccessBody')}
                    </Text>
                    <Button
                      label={t('contactSendAnother')}
                      variant="outline"
                      onPress={() => setSent(false)}
                      style={styles.successBtn}
                    />
                  </FadeInView>
                ) : (
                  <>
                    <FormField
                      label={t('contactCompany')}
                      required
                      value={values.company}
                      onChangeText={set('company')}
                      error={errors.company}
                      maxLength={150}
                      autoCapitalize="words"
                      returnKeyType="next"
                    />
                    <FormField
                      label={t('email')}
                      required
                      value={values.email}
                      onChangeText={set('email')}
                      error={errors.email}
                      maxLength={200}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
                    />
                    <FormField
                      label={t('contactPhone')}
                      required
                      value={values.phone}
                      onChangeText={set('phone')}
                      error={errors.phone}
                      maxLength={40}
                      keyboardType="phone-pad"
                      autoComplete="tel"
                    />
                    <FormField
                      label={`${t('contactDescription')} ${t(
                        'contactOptional',
                      )}`}
                      value={values.description}
                      onChangeText={set('description')}
                      error={errors.description}
                      maxLength={5000}
                      multiline
                    />

                    <PressableScale
                      onPress={() => {
                        setConsent(c => !c);
                        if (errors.consent) {
                          setErrors(e => ({ ...e, consent: '' }));
                        }
                      }}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: consent }}
                      style={styles.consentRow}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          consent && styles.checkboxOn,
                          Boolean(errors.consent) && styles.checkboxError,
                        ]}
                      >
                        {consent ? (
                          <Icon name="check" size={15} color={colors.white} />
                        ) : null}
                      </View>
                      <View style={styles.consentText}>
                        {data?.formText ? (
                          <RichTextView
                            html={data.formText}
                            inset={110}
                            textStyle={SMALL_TEXT}
                          />
                        ) : (
                          <Text style={styles.consentFallback}>
                            {t('contactConsentBefore')}
                            <Text
                              style={styles.consentLink}
                              accessibilityRole="link"
                              onPress={() =>
                                navigation.navigate('Legal', {
                                  slug: 'privacy',
                                })
                              }
                            >
                              {t('contactConsentLink')}
                            </Text>
                            {t('contactConsentAfter')}
                          </Text>
                        )}
                      </View>
                    </PressableScale>
                    {errors.consent ? (
                      <Text style={styles.errorText}>{errors.consent}</Text>
                    ) : null}

                    <Button
                      label={t('contactSend')}
                      onPress={handleSend}
                      loading={sending}
                      disabled={!consent}
                      style={styles.sendBtn}
                    />
                  </>
                )}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  body: {
    marginTop: -44,
    paddingHorizontal: 16,
    gap: 14,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 18,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderColor: colors.n300,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxOn: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
  },
  checkboxError: {
    borderColor: colors.danger,
  },
  consentText: {
    flex: 1,
  },
  consentFallback: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.n500,
  },
  consentLink: {
    fontFamily: fonts.semiBold,
    color: colors.teal,
    textDecorationLine: 'underline',
  },
  errorText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.danger,
    marginTop: 4,
  },
  sendBtn: {
    marginTop: 16,
  },
  success: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.successTrack,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  successTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.n900,
  },
  successBody: {
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.n600,
    textAlign: 'center',
    marginTop: 6,
  },
  successBtn: {
    marginTop: 18,
    alignSelf: 'stretch',
  },
});
