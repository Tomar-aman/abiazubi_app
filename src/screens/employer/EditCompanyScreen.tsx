import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ApiError, extractFieldErrors } from '../../api/client';
import { updateMyCompany, useMyCompany } from '../../api/employer';
import type { CompanyFormValues } from '../../api/types';
import { Button } from '../../components/Button';
import { CompanyLogo } from '../../components/CompanyLogo';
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
import { colors, fonts, radii, shadows } from '../../theme/tokens';
import {
  formatCities,
  htmlToPlainText,
  isValidEmail,
  isYouTubeUrl,
} from '../../utils/format';
import {
  MAX_IMAGE_BYTES,
  MAX_LOGO_BYTES,
  MediaValidationError,
  pickAndUploadDocuments,
  pickAndUploadImages,
} from '../../utils/mediaPicker';
import { AnimatedModal, PressableScale } from '../../components/motion';

type Props = {
  navigation: NativeStackScreenProps<
    RootStackParamList,
    'EditCompany'
  >['navigation'] & {
    navigate: (screen: string) => void;
  };
};

export function EditCompanyScreen({ navigation }: Props) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const companyQuery = useMyCompany();

  const [form, setForm] = useState<CompanyFormValues | null>(null);
  const [initialJson, setInitialJson] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingDocs, setUploadingDocs] = useState(false);

  const [descSheetOpen, setDescSheetOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoInput, setVideoInput] = useState('');
  const [videoError, setVideoError] = useState('');

  useEffect(() => {
    const c = companyQuery.data;
    if (!c) {
      return;
    }
    const next: CompanyFormValues = {
      name: c.name || '',
      logo: c.logo ?? null,
      status: c.status || 'active',
      email: c.email || '',
      phone: c.phone || '',
      mobile: c.mobile || '',
      website: c.website || '',
      address: {
        street: c.address?.street || '',
        zip: c.address?.zip || '',
        city: c.address?.city || '',
      },
      description: c.description || '',
      images: c.images || [],
      documents: c.documents || [],
      videos: c.videos || [],
    };
    setForm(next);
    setInitialJson(JSON.stringify(next));
  }, [companyQuery.data]);

  const isDirty = useMemo(
    () => Boolean(form && initialJson && JSON.stringify(form) !== initialJson),
    [form, initialJson],
  );

  const goBackSafe = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Dashboard');
    }
  };

  const handleBack = () => {
    if (isDirty) {
      setDiscardOpen(true);
    } else {
      goBackSafe();
    }
  };

  const handleUploadLogo = async () => {
    if (!form) {
      return;
    }
    setUploadingLogo(true);
    try {
      const files = await pickAndUploadImages({
        selectionLimit: 1,
        maxBytes: MAX_LOGO_BYTES,
        sizeErrorCode: 'logo_size',
      });
      if (files[0]) {
        setForm(prev => (prev ? { ...prev, logo: files[0] } : prev));
      }
    } catch (err) {
      if (err instanceof MediaValidationError && err.code === 'logo_size') {
        showToast(t('maxLogoSizeError'), 'error');
      } else if (err instanceof ApiError) {
        showToast(err.message, 'error');
      } else {
        showToast(t('somethingWrong'), 'error');
      }
    } finally {
      setUploadingLogo(false);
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
        setForm(prev =>
          prev
            ? { ...prev, images: [...prev.images, ...files].slice(0, 20) }
            : prev,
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
        setForm(prev =>
          prev
            ? { ...prev, documents: [...prev.documents, ...files].slice(0, 20) }
            : prev,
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

  const handleAddVideo = () => {
    const trimmed = videoInput.trim();
    if (!trimmed || !isYouTubeUrl(trimmed)) {
      setVideoError(t('onlyYoutubeLinks'));
      return;
    }
    setForm(prev =>
      prev ? { ...prev, videos: [...prev.videos, trimmed].slice(0, 10) } : prev,
    );
    setVideoInput('');
    setVideoError('');
    setVideoModalOpen(false);
  };

  const validate = (): boolean => {
    if (!form) {
      return false;
    }
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) {
      nextErrors.name = t('requiredFieldError');
    }
    if (!form.email.trim()) {
      nextErrors.email = t('requiredFieldError');
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = t('invalidEmailError');
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!form || !companyQuery.data || !validate()) {
      return;
    }
    setSaving(true);
    try {
      const updated = await updateMyCompany(companyQuery.data._id, form);
      queryClient.setQueryData(['employer', 'company'], updated);
      setInitialJson(JSON.stringify(form));
      showToast(t('saved'));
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

  if (companyQuery.isLoading || !form) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" />
        <FormHeader
          title={t('editCompanyTitle')}
          onBack={() => navigation.goBack()}
        />
        <View style={styles.statePad}>
          {companyQuery.isError ? (
            <ErrorState onRetry={() => companyQuery.refetch()} />
          ) : (
            <ListSkeleton count={3} />
          )}
        </View>
      </View>
    );
  }

  const descPlain = htmlToPlainText(form.description);

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" />
      <FormHeader title={t('editCompanyTitle')} onBack={handleBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <FormCard icon="image" title={t('logo')}>
          <View style={styles.logoRow}>
            <PressableScale
              onPress={handleUploadLogo}
              disabled={uploadingLogo}
              style={styles.logoBox}
            >
              {uploadingLogo ? (
                <ActivityIndicator size="small" color={colors.teal} />
              ) : (
                <CompanyLogo
                  name={form.name || 'UniRegional'}
                  logoUrl={form.logo?.url}
                  size={56}
                  radius={12}
                  borderless
                />
              )}
              <View style={styles.logoBadge}>
                <Icon name="edit" size={14} color={colors.white} />
              </View>
            </PressableScale>

            <View style={styles.logoInfoCol}>
              <Text style={styles.logoInfo}>{t('logoInfoLine1')}</Text>
              <Text style={styles.logoInfo}>{t('logoInfoLine2')}</Text>
              <PressableScale onPress={handleUploadLogo} hitSlop={6}>
                <Text style={styles.logoChange}>{t('changeLogo')}</Text>
              </PressableScale>
              {form.logo ? (
                <PressableScale
                  onPress={() =>
                    setForm(prev => (prev ? { ...prev, logo: null } : prev))
                  }
                  hitSlop={6}
                >
                  <Text style={styles.logoRemove}>{t('removeLogo')}</Text>
                </PressableScale>
              ) : null}
            </View>
          </View>
        </FormCard>

        <FormCard icon="business" title={t('general')}>
          <FormField
            label={t('companyName')}
            required
            value={form.name}
            onChangeText={name => setForm(p => (p ? { ...p, name } : p))}
            maxLength={150}
            error={errors.name}
          />
          <StatusSwitch
            value={form.status === 'active'}
            onChange={active =>
              setForm(p =>
                p ? { ...p, status: active ? 'active' : 'inactive' } : p,
              )
            }
            activeLabel={t('statusActive')}
            inactiveLabel={t('statusInactive')}
            hint={t('companyVisibleHint')}
          />
        </FormCard>

        <FormCard icon="phone" title={t('contact')}>
          <FormField
            label={t('email')}
            required
            leadIcon="email"
            value={form.email}
            onChangeText={email => setForm(p => (p ? { ...p, email } : p))}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />
          <FormField
            label={t('phone')}
            leadIcon="phone"
            value={form.phone}
            onChangeText={phone => setForm(p => (p ? { ...p, phone } : p))}
            keyboardType="phone-pad"
            maxLength={40}
            error={errors.phone}
          />
          <FormField
            label={t('mobileOptional')}
            leadIcon="phone"
            value={form.mobile}
            onChangeText={mobile => setForm(p => (p ? { ...p, mobile } : p))}
            keyboardType="phone-pad"
            maxLength={40}
            error={errors.mobile}
          />
          <FormField
            label={t('website')}
            leadIcon="web"
            value={form.website}
            onChangeText={website => setForm(p => (p ? { ...p, website } : p))}
            autoCapitalize="none"
            keyboardType="url"
            maxLength={300}
            error={errors.website}
            containerStyle={styles.noMargin}
          />
        </FormCard>

        <FormCard icon="location" title={t('address')}>
          <FormField
            label={t('streetAddress')}
            leadIcon="location"
            value={form.address.street}
            onChangeText={street =>
              setForm(p =>
                p ? { ...p, address: { ...p.address, street } } : p,
              )
            }
            maxLength={150}
            error={errors['address.street']}
          />
          <View style={styles.row2}>
            <FormField
              label={t('zipCode')}
              value={form.address.zip}
              onChangeText={zip =>
                setForm(p => (p ? { ...p, address: { ...p.address, zip } } : p))
              }
              maxLength={20}
              error={errors['address.zip']}
              containerStyle={styles.row2Col}
            />
            <FormField
              label={t('city')}
              value={form.address.city}
              onChangeText={city =>
                setForm(p =>
                  p ? { ...p, address: { ...p.address, city } } : p,
                )
              }
              maxLength={100}
              error={errors['address.city']}
              containerStyle={styles.row2Col}
            />
          </View>
        </FormCard>

        <FormCard icon="document" title={t('description')}>
          <Text style={styles.descPrev} numberOfLines={3}>
            {descPlain || t('noDescriptionYet')}
          </Text>
          <Button
            label={t('editDescription')}
            variant="outline"
            onPress={() => setDescSheetOpen(true)}
            leftIcon={<Icon name="edit" size={18} color={colors.teal} />}
            style={styles.descBtn}
            textStyle={styles.descBtnText}
          />
        </FormCard>

        <ImagesUploadCard
          images={form.images}
          uploading={uploadingImages}
          onUpload={handleUploadImages}
          onRemove={idx =>
            setForm(p =>
              p ? { ...p, images: p.images.filter((_, i) => i !== idx) } : p,
            )
          }
        />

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

        <FormCard
          icon="play"
          title={t('youtubeVideos')}
          style={styles.noMargin}
        >
          {form.videos.map((url, idx) => (
            <View key={`${url}-${idx}`} style={styles.videoRow}>
              <FormField
                leadIcon="link"
                value={url}
                onChangeText={nextUrl =>
                  setForm(p =>
                    p
                      ? {
                          ...p,
                          videos: p.videos.map((v, i) =>
                            i === idx ? nextUrl : v,
                          ),
                        }
                      : p,
                  )
                }
                error={errors[`videos.${idx}`]}
                containerStyle={styles.videoField}
              />
              <PressableScale
                onPress={() =>
                  setForm(p =>
                    p
                      ? { ...p, videos: p.videos.filter((_, i) => i !== idx) }
                      : p,
                  )
                }
                style={styles.videoDelBtn}
              >
                <Icon name="delete" size={18} color={colors.danger} />
              </PressableScale>
            </View>
          ))}

          {form.videos.length < 10 ? (
            <PressableScale
              onPress={() => {
                setVideoInput('');
                setVideoError('');
                setVideoModalOpen(true);
              }}
              hitSlop={6}
              style={styles.addVideoBtn}
            >
              <Icon name="add" size={18} color={colors.teal} />
              <Text style={styles.addVideoText}>{t('addVideoLink')}</Text>
            </PressableScale>
          ) : null}
        </FormCard>
      </ScrollView>

      <BottomActionBar>
        <Button
          label={t('preview')}
          variant="outline"
          onPress={() =>
            navigation.navigate('CompanyPreview', {
              companyId: companyQuery.data!._id,
              form,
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
          goBackSafe();
        }}
      />

      <AnimatedModal
        visible={videoModalOpen}
        variant="dialog"
        overlayStyle={styles.modalOverlay}
        onRequestClose={() => setVideoModalOpen(false)}
      >
        <View style={[styles.modalCard, shadows.dialog]}>
          <Text style={styles.modalTitle}>{t('addVideoTitle')}</Text>
          <FormField
            leadIcon="link"
            value={videoInput}
            onChangeText={setVideoInput}
            placeholder={t('videoUrlPlaceholder')}
            autoCapitalize="none"
            keyboardType="url"
            error={videoError}
            containerStyle={styles.modalField}
          />
          <View style={styles.modalBtns}>
            <Button
              label={t('cancel')}
              variant="neutral"
              onPress={() => setVideoModalOpen(false)}
              style={styles.modalBtn}
            />
            <Button
              label={t('apply')}
              variant="primary"
              onPress={handleAddVideo}
              style={styles.modalBtn}
            />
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
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  logoBox: {
    width: 84,
    height: 84,
    borderRadius: radii.tileLg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.teal,
    backgroundColor: colors.tealUploadBg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoBadge: {
    position: 'absolute',
    right: -6,
    bottom: -6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.violet,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoInfoCol: {
    flex: 1,
  },
  logoInfo: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 19,
    color: colors.n500,
  },
  logoChange: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.teal,
    marginTop: 2,
  },
  logoRemove: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.danger,
    marginTop: 4,
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
  },
  row2Col: {
    flex: 1,
    marginBottom: 0,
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
  descBtn: {
    height: 44,
    borderRadius: radii.lg,
    marginTop: 12,
  },
  descBtnText: {
    fontSize: 14,
  },
  videoRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  videoField: {
    flex: 1,
    marginBottom: 0,
  },
  videoDelBtn: {
    width: 36,
    height: 48,
    borderRadius: radii.lg,
    backgroundColor: colors.dangerTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addVideoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  addVideoText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.teal,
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
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: radii.sheet,
    padding: 20,
  },
  modalTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 18,
    color: colors.n900,
    marginBottom: 14,
  },
  modalField: {
    marginBottom: 12,
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  modalBtn: {
    flex: 1,
    height: 48,
  },
});
