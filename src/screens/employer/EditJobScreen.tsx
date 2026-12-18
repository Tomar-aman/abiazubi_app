import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ApiError, extractFieldErrors } from '../../api/client';
import {
  createEmployerJob,
  updateEmployerJob,
  useEmployerJob,
  useMyCompany,
} from '../../api/employer';
import { useJobTypes } from '../../api/public';
import type { JobFormValues } from '../../api/types';
import { useAuth } from '../../auth/AuthContext';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import {
  BottomActionBar,
  FormCard,
  FormField,
  FormHeader,
  StatusSwitch,
} from '../../components/FormComponents';
import { Icon } from '../../components/Icon';
import {
  DocumentsUploadCard,
  ImagesUploadCard,
} from '../../components/MediaFormSections';
import { RichTextSheet } from '../../components/RichTextSheet';
import { ErrorState, ListSkeleton } from '../../components/States';
import { useToast } from '../../components/Toast';
import { useT } from '../../i18n';
import type { RootStackParamList } from '../../navigation/types';
import { colors, fonts, radii } from '../../theme/tokens';
import {
  formatCities,
  htmlToPlainText,
  isValidEmail,
} from '../../utils/format';
import {
  MAX_IMAGE_BYTES,
  MediaValidationError,
  pickAndUploadDocuments,
  pickAndUploadImages,
} from '../../utils/mediaPicker';
import { AnimatedModal, PressableScale } from '../../components/motion';

type Props = NativeStackScreenProps<RootStackParamList, 'EditJob'>;

const EMPTY_JOB_FORM: JobFormValues = {
  title: '',
  jobTypes: [],
  status: 'active',
  applicationEmail: '',
  description: '',
  images: [],
  documents: [],
};

export function EditJobScreen({ route, navigation }: Props) {
  const { jobId } = route.params;
  const isNew = jobId === 'new';
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { showToast } = useToast();

  const companyQuery = useMyCompany();
  const jobTypesQuery = useJobTypes();
  const jobQuery = useEmployerJob(jobId, !isNew);

  const [form, setForm] = useState<JobFormValues | null>(
    isNew ? EMPTY_JOB_FORM : null,
  );
  const [initialJson, setInitialJson] = useState(
    isNew ? JSON.stringify(EMPTY_JOB_FORM) : '',
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingDocs, setUploadingDocs] = useState(false);

  const [descSheetOpen, setDescSheetOpen] = useState(false);
  const [typeModalOpen, setTypeModalOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);

  useEffect(() => {
    if (isNew || !jobQuery.data) {
      return;
    }
    const j = jobQuery.data;
    const next: JobFormValues = {
      title: j.title || '',
      jobTypes: j.jobTypes || [],
      status: j.status || 'active',
      applicationEmail: j.applicationEmail || '',
      description: j.description || '',
      images: j.images || [],
      documents: j.documents || [],
    };
    setForm(next);
    setInitialJson(JSON.stringify(next));
  }, [isNew, jobQuery.data]);

  const isDirty = Boolean(
    form && initialJson && JSON.stringify(form) !== initialJson,
  );

  const handleBack = () => {
    if (isDirty) {
      setDiscardOpen(true);
    } else {
      navigation.goBack();
    }
  };

  const handleUploadImages = async () => {
    if (!form) {
      return;
    }
    const remaining = Math.max(0, 20 - form.images.length);
    if (remaining === 0) {
      return;
    }
    setUploadingImages(true);
    try {
      const files = await pickAndUploadImages({
        selectionLimit: Math.min(10, remaining),
        maxBytes: MAX_IMAGE_BYTES,
        sizeErrorCode: 'image_size',
      });
      if (files.length > 0) {
        setForm(p =>
          p ? { ...p, images: [...p.images, ...files].slice(0, 20) } : p,
        );
      }
    } catch (err) {
      if (err instanceof MediaValidationError && err.code === 'image_size') {
        showToast(t('maxImageSizeError'), 'error');
      } else if (err instanceof ApiError) {
        showToast(err.message, 'error');
      } else {
        showToast(t('somethingWrong'), 'error');
      }
    } finally {
      setUploadingImages(false);
    }
  };

  const handleUploadDocs = async () => {
    if (!form) {
      return;
    }
    setUploadingDocs(true);
    try {
      const files = await pickAndUploadDocuments(true);
      if (files.length > 0) {
        setForm(p =>
          p ? { ...p, documents: [...p.documents, ...files].slice(0, 20) } : p,
        );
      }
    } catch (err) {
      if (err instanceof MediaValidationError && err.code === 'doc_size') {
        showToast(t('maxDocumentSizeError'), 'error');
      } else if (err instanceof ApiError) {
        showToast(err.message, 'error');
      } else {
        showToast(t('somethingWrong'), 'error');
      }
    } finally {
      setUploadingDocs(false);
    }
  };

  const validate = (): boolean => {
    if (!form) {
      return false;
    }
    const nextErrors: Record<string, string> = {};
    if (!form.title.trim()) {
      nextErrors.title = t('requiredFieldError');
    }
    if (!form.applicationEmail.trim()) {
      nextErrors.applicationEmail = t('requiredFieldError');
    } else if (!isValidEmail(form.applicationEmail)) {
      nextErrors.applicationEmail = t('invalidEmailError');
    }
    if (!htmlToPlainText(form.description)) {
      nextErrors.description = t('requiredFieldError');
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!form || !validate()) {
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
      if (isNew) {
        await createEmployerJob(payload);
      } else {
        await updateEmployerJob(jobId, payload);
      }
      await queryClient.invalidateQueries({ queryKey: ['employer', 'jobs'] });
      if (!isNew) {
        await queryClient.invalidateQueries({
          queryKey: ['employer', 'job', jobId],
        });
      }
      setInitialJson(JSON.stringify(form));
      showToast(t('saved'));
      navigation.goBack();
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldMap = extractFieldErrors(err);
        if (Object.keys(fieldMap).length > 0) {
          setErrors(fieldMap);
        } else {
          showToast(err.message, 'error');
        }
      } else {
        showToast(t('somethingWrong'), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  if (!isNew && (jobQuery.isLoading || !form)) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" />
        <FormHeader
          title={t('editJobTitle')}
          onBack={() => navigation.goBack()}
        />
        <View style={styles.statePad}>
          {jobQuery.isError ? (
            <ErrorState onRetry={() => jobQuery.refetch()} />
          ) : (
            <ListSkeleton count={3} />
          )}
        </View>
      </View>
    );
  }

  if (!form) {
    return null;
  }

  const companyName = companyQuery.data?.name || user?.company?.name || '';
  const allJobTypes = jobTypesQuery.data?.items ?? [];
  const descPlain = htmlToPlainText(form.description);

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" />
      <FormHeader
        title={isNew ? t('createJobTitle') : t('editJobTitle')}
        onBack={handleBack}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <FormCard icon="work" title={t('general')}>
          <FormField
            label={t('companySection')}
            leadIcon="business"
            trailIcon="lock"
            value={companyName}
            readOnly
          />

          <FormField
            label={t('jobTitleLabel')}
            required
            value={form.title}
            onChangeText={title => setForm(p => (p ? { ...p, title } : p))}
            maxLength={150}
            error={errors.title}
          />

          <View style={styles.field}>
            <Text style={styles.label}>{t('jobTypeLabel')}</Text>
            <View style={styles.mchips}>
              {form.jobTypes.map(jt => (
                <PressableScale
                  key={jt._id}
                  onPress={() =>
                    setForm(p =>
                      p
                        ? {
                            ...p,
                            jobTypes: p.jobTypes.filter(
                              item => item._id !== jt._id,
                            ),
                          }
                        : p,
                    )
                  }
                  style={styles.mchip}
                >
                  <Text style={styles.mchipText}>{jt.name}</Text>
                  <Icon name="close" size={16} color={colors.teal} />
                </PressableScale>
              ))}
              <PressableScale
                onPress={() => setTypeModalOpen(true)}
                style={styles.mchipAdd}
              >
                <Text style={styles.mchipAddText}>{t('addJobTypeChip')}</Text>
              </PressableScale>
            </View>
          </View>

          <StatusSwitch
            value={form.status === 'active'}
            onChange={active =>
              setForm(p =>
                p ? { ...p, status: active ? 'active' : 'inactive' } : p,
              )
            }
            activeLabel={t('statusActive')}
            inactiveLabel={t('statusInactive')}
            hint={t('jobVisibleHint')}
          />
        </FormCard>

        <FormCard icon="email" title={t('applicationsByEmail')}>
          <FormField
            label={t('email')}
            required
            leadIcon="email"
            value={form.applicationEmail}
            onChangeText={applicationEmail =>
              setForm(p => (p ? { ...p, applicationEmail } : p))
            }
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.applicationEmail}
            containerStyle={styles.noMargin}
          />
        </FormCard>

        <FormCard icon="document" title={t('description')} required>
          <Text style={styles.descPrev} numberOfLines={3}>
            {descPlain || t('noDescriptionYet')}
          </Text>
          {errors.description ? (
            <Text style={styles.errText}>{errors.description}</Text>
          ) : null}
          <Button
            label={t('editDescription')}
            variant="outline"
            onPress={() => setDescSheetOpen(true)}
            leftIcon={<Icon name="edit" size={18} color={colors.teal} />}
            style={styles.descBtn}
            textStyle={styles.descBtnText}
          />
        </FormCard>

        <DocumentsUploadCard
          documents={form.documents}
          uploading={uploadingDocs}
          onUpload={handleUploadDocs}
          onRemove={idx =>
            setForm(p =>
              p
                ? { ...p, documents: p.documents.filter((_, i) => i !== idx) }
                : p,
            )
          }
        />

        <ImagesUploadCard
          images={form.images}
          uploading={uploadingImages}
          onUpload={handleUploadImages}
          onRemove={idx =>
            setForm(p =>
              p ? { ...p, images: p.images.filter((_, i) => i !== idx) } : p,
            )
          }
          noMargin
        />
      </ScrollView>

      <BottomActionBar>
        <Button
          label={t('preview')}
          variant="outline"
          onPress={() =>
            navigation.navigate('JobPreview', {
              jobId,
              form,
              companyName,
              companyLogo:
                companyQuery.data?.logo ?? user?.company?.logo ?? null,
              companyEmail: companyQuery.data?.email || '',
              companyPhone:
                companyQuery.data?.phone || companyQuery.data?.mobile || '',
              companyWebsite: companyQuery.data?.website || '',
              companyAddress: companyQuery.data?.address ?? {
                street: '',
                zip: '',
                city: '',
              },
              companyCities: formatCities(companyQuery.data?.cities),
            })
          }
          leftIcon={<Icon name="visibility" size={20} color={colors.teal} />}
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

      <RichTextSheet
        visible={descSheetOpen}
        initialHtml={form.description}
        onClose={() => setDescSheetOpen(false)}
        onApply={html => {
          setForm(p => (p ? { ...p, description: html } : p));
          setDescSheetOpen(false);
        }}
      />

      <AnimatedModal
        visible={typeModalOpen}
        variant="sheet"
        overlayStyle={styles.modalOverlay}
        onRequestClose={() => setTypeModalOpen(false)}
      >
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>{t('selectJobTypes')}</Text>
          {allJobTypes.map(jt => {
            const selected = form.jobTypes.some(item => item._id === jt._id);
            return (
              <PressableScale
                key={jt._id}
                onPress={() =>
                  setForm(p => {
                    if (!p) {
                      return p;
                    }
                    const exists = p.jobTypes.some(item => item._id === jt._id);
                    if (exists) {
                      return {
                        ...p,
                        jobTypes: p.jobTypes.filter(
                          item => item._id !== jt._id,
                        ),
                      };
                    }
                    if (p.jobTypes.length >= 20) {
                      return p;
                    }
                    return { ...p, jobTypes: [...p.jobTypes, jt] };
                  })
                }
                style={[styles.typeRow, selected && styles.typeRowActive]}
              >
                <Text
                  style={[
                    styles.typeRowText,
                    selected && styles.typeRowTextActive,
                  ]}
                >
                  {jt.name}
                </Text>
                {selected ? (
                  <Icon name="check" size={20} color={colors.teal} />
                ) : null}
              </PressableScale>
            );
          })}
          <Button
            label={t('done' as never) === undefined ? t('apply') : t('apply')}
            variant="primary"
            onPress={() => setTypeModalOpen(false)}
            style={styles.doneBtn}
          />
        </View>
      </AnimatedModal>

      <ConfirmDialog
        visible={discardOpen}
        icon="close"
        title={t('discardChangesTitle')}
        body={t('discardChangesBody')}
        cancelLabel={t('cancel')}
        confirmLabel={t('discard')}
        destructive
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          setDiscardOpen(false);
          navigation.goBack();
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  statePad: {
    padding: 16,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 20,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.fieldLabel,
    marginBottom: 6,
  },
  mchips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.n200,
    borderRadius: radii.xl,
    padding: 10,
  },
  mchip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.tealTint,
    paddingVertical: 6,
    paddingLeft: 11,
    paddingRight: 8,
    borderRadius: radii.md,
  },
  mchipText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.teal,
  },
  mchipAdd: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.n300,
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: radii.md,
  },
  mchipAddText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.n600,
  },
  noMargin: {
    marginBottom: 0,
  },
  descPrev: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 21,
    color: colors.n700,
  },
  errText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.danger,
    marginTop: 6,
  },
  descBtn: {
    height: 44,
    borderRadius: radii.lg,
    marginTop: 12,
  },
  descBtnText: {
    fontSize: 14,
  },
  barBtn: {
    flex: 1,
  },
  barBtnText: {
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    paddingTop: 10,
    paddingHorizontal: 20,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.n200,
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 18,
    color: colors.n900,
    marginBottom: 12,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: radii.xl,
  },
  typeRowActive: {
    backgroundColor: colors.tealTint,
  },
  typeRowText: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.n800,
  },
  typeRowTextActive: {
    fontFamily: fonts.bold,
    color: colors.teal,
  },
  doneBtn: {
    marginTop: 14,
  },
});
