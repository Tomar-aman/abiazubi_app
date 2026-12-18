import React, { useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ApiError } from '../../api/client';
import { updateMyCompany } from '../../api/employer';
import { Button } from '../../components/Button';
import { CompanyDetailView } from '../../components/CompanyDetailView';
import { BottomActionBar } from '../../components/FormComponents';
import { Icon } from '../../components/Icon';
import { useToast } from '../../components/Toast';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { colors } from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'CompanyPreview'>;

export function CompanyPreviewScreen({ route, navigation }: Props) {
  const { companyId, form, companyCities } = route.params;
  const { t } = useT();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateMyCompany(companyId, form);
      queryClient.setQueryData(['employer', 'company'], updated);
      showToast(t('saved'));
      navigation.goBack();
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
      <CompanyDetailView
        isPreview
        data={{
          _id: companyId,
          name: form.name,
          logo: form.logo,
          email: form.email,
          phone: form.phone,
          mobile: form.mobile,
          website: form.website,
          address: form.address,
          description: form.description,
          videos: form.videos,
          images: form.images,
          documents: form.documents,
          citiesText: companyCities,
          jobs: [],
        }}
        onBack={() => navigation.goBack()}
      />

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
