import React, { useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ApiError } from '../../api/client';
import { createEmployerJob, updateEmployerJob } from '../../api/employer';
import { Button } from '../../components/Button';
import { BottomActionBar } from '../../components/FormComponents';
import { Icon } from '../../components/Icon';
import { JobDetailView } from '../../components/JobDetailView';
import { useToast } from '../../components/Toast';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { colors } from '../../theme/tokens';
import { htmlToPlainText, isValidEmail } from '../../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'JobPreview'>;

export function JobPreviewScreen({ route, navigation }: Props) {
  const {
    jobId,
    form,
    companyName,
    companyLogo,
    companyEmail,
    companyPhone,
    companyWebsite,
    companyAddress,
    companyCities,
  } = route.params;
  const { t } = useT();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.title.trim()) {
      showToast(`${t('jobTitleLabel')}: ${t('requiredFieldError')}`, 'error');
      return;
    }
    if (!form.applicationEmail.trim() || !isValidEmail(form.applicationEmail)) {
      showToast(t('invalidEmailError'), 'error');
      return;
    }
    if (!htmlToPlainText(form.description)) {
      showToast(`${t('description')}: ${t('requiredFieldError')}`, 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        jobTypes: form.jobTypes.map(jt => jt._id),
        status: form.status,
        applicationEmail: form.applicationEmail.trim(),
        description: form.description,
        images: form.images,
        documents: form.documents,
      };
      if (jobId === 'new') {
        await createEmployerJob(payload);
      } else {
        await updateEmployerJob(jobId, payload);
      }
      await queryClient.invalidateQueries({ queryKey: ['employer', 'jobs'] });
      if (jobId !== 'new') {
        await queryClient.invalidateQueries({
          queryKey: ['employer', 'job', jobId],
        });
      }
      showToast(t('saved'));
      navigation.pop(2);
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(err.message, 'error');
      } else {
        showToast(t('somethingWrong'), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <JobDetailView
        isPreview
        data={{
          _id: jobId,
          title: form.title,
          jobTypes: form.jobTypes,
          description: form.description,
          images: form.images,
          documents: form.documents,
          contactEmail: form.applicationEmail || companyEmail,
          contactPhone: companyPhone,
          contactWebsite: companyWebsite,
          companyId: '',
          companyName,
          companyLogo,
          companyAddress,
          companyCitiesText: companyCities,
        }}
        onBack={() => navigation.goBack()}
        bottomBar={
          <BottomActionBar>
            <Button
              label={t('edit')}
              variant="outline"
              onPress={() => navigation.goBack()}
              leftIcon={<Icon name="edit" size={20} color={colors.teal} />}
              style={styles.barBtn}
              textStyle={styles.barBtnText}
            />
            <Button
              label={t('save')}
              variant="primary"
              loading={saving}
              onPress={handleSave}
              leftIcon={<Icon name="check" size={20} color={colors.white} />}
              style={styles.barBtn}
              textStyle={styles.barBtnText}
            />
          </BottomActionBar>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  barBtn: {
    flex: 1,
  },
  barBtnText: {
    fontSize: 15,
  },
});
