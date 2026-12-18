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
import { changePassword, useMyCompany } from '../../api/employer';
import { useAuth } from '../../auth/AuthContext';
import { Button } from '../../components/Button';
import { CompanyLogo } from '../../components/CompanyLogo';
import {
  BottomActionBar,
  FormCard,
  FormField,
  FormHeader,
} from '../../components/FormComponents';
import { Icon } from '../../components/Icon';
import { useToast } from '../../components/Toast';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { colors, fonts, shadows } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'MyProfile'>;

export function ProfileScreen({ navigation }: Props) {
  const { t } = useT();
  const { user, updateToken } = useAuth();
  const { showToast } = useToast();
  const companyQuery = useMyCompany();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const companyName = companyQuery.data?.name || user?.company?.name || '';
  const companyLogo =
    companyQuery.data?.logo?.url ?? user?.company?.logo?.url ?? null;

  const handleSave = async () => {
    const nextErrors: Record<string, string> = {};
    if (!currentPassword) {
      nextErrors.currentPassword = t('requiredFieldError');
    }
    if (newPassword.length < 8) {
      nextErrors.newPassword = t('passwordTooShort');
    }
    if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = t('passwordsDoNotMatch');
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      await updateToken(res.token);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast(t('passwordChanged'));
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldMap = extractFieldErrors(err);
        if (Object.keys(fieldMap).length > 0) {
          setErrors(fieldMap);
        } else {
          setErrors({ currentPassword: err.message });
        }
      } else {
        showToast(t('somethingWrong'), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" />
      <FormHeader title={t('myProfile')} onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.avatarBlock}>
          <CompanyLogo
            name={companyName || 'UniRegional'}
            logoUrl={companyLogo}
            size={88}
            radius={14}
            borderless
            style={shadows.logoDetail}
          />
          <Text style={styles.companyName}>{companyName}</Text>
        </View>

        <FormCard icon="person" title={t('personalDetails')}>
          <FormField
            label={t('email')}
            leadIcon="email"
            trailIcon="lock"
            value={user?.email || ''}
            readOnly
            hint={t('emailCannotChange')}
            containerStyle={styles.noMargin}
          />
        </FormCard>

        <FormCard
          icon="lock"
          title={t('changePassword')}
          style={styles.noMargin}
        >
          <FormField
            label={t('currentPassword')}
            leadIcon="lock"
            trailIcon="visibility"
            onTrailPress={() => setShowCurrent(p => !p)}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder={t('passwordPlaceholder')}
            secureTextEntry={!showCurrent}
            autoCapitalize="none"
            error={errors.currentPassword}
          />

          <FormField
            label={t('newPassword')}
            leadIcon="lock"
            trailIcon="visibility"
            onTrailPress={() => setShowNew(p => !p)}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder={t('passwordPlaceholder')}
            secureTextEntry={!showNew}
            autoCapitalize="none"
            error={errors.newPassword}
          />

          <FormField
            label={t('confirmPassword')}
            leadIcon="lock"
            trailIcon="visibility"
            onTrailPress={() => setShowConfirm(p => !p)}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder={t('passwordPlaceholder')}
            secureTextEntry={!showConfirm}
            autoCapitalize="none"
            error={errors.confirmPassword}
          />

          <Text style={styles.minHint}>{t('min8Chars')}</Text>
        </FormCard>
      </ScrollView>

      <BottomActionBar>
        <Button
          label={t('save')}
          variant="primary"
          loading={saving}
          onPress={handleSave}
          leftIcon={<Icon name="check" size={20} color={colors.white} />}
          style={styles.saveBtn}
          textStyle={styles.saveBtnText}
        />
      </BottomActionBar>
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
    padding: 16,
    paddingBottom: 24,
  },
  avatarBlock: {
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    marginBottom: 18,
  },
  companyName: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.n900,
    marginTop: 4,
    textAlign: 'center',
  },
  minHint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.n500,
  },
  noMargin: {
    marginBottom: 0,
  },
  saveBtn: {
    flex: 1,
  },
  saveBtnText: {
    fontSize: 15,
  },
});
