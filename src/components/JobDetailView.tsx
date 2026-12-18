import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Address, JobType, StoredFile } from '../api/types';
import { useT } from '../i18n';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import {
  displayWebsite,
  formatAddress,
  openEmail,
  openPhone,
  openWebsite,
} from '../utils/format';
import { Chip, FavHeart } from './Chip';
import { CompanyLogo } from './CompanyLogo';
import { ContactRow } from './ContactRow';
import { DocumentList } from './DocumentList';
import { GalleryGrid } from './GalleryGrid';
import { Icon } from './Icon';
import { RichTextView } from './RichTextView';
import { TealHeader } from './TealHeader';
import { PressableScale } from './motion';

export interface JobDetailViewData {
  _id: string;
  title: string;
  jobTypes: JobType[];
  description: string;
  images: StoredFile[];
  documents: StoredFile[];
  contactEmail: string;
  contactPhone: string;
  contactWebsite: string;
  companyId: string;
  companyName: string;
  companyLogo: StoredFile | null;
  companyAddress: Address;
  companyCitiesText: string;
}

interface JobDetailViewProps {
  data: JobDetailViewData;
  isPreview?: boolean;
  isFavourite?: boolean;
  onToggleFavourite?: () => void;
  onBack: () => void;
  onOpenCompany?: () => void;
  bottomBar?: React.ReactNode;
}

export function JobDetailView({
  data,
  isPreview = false,
  isFavourite = false,
  onToggleFavourite,
  onBack,
  onOpenCompany,
  bottomBar,
}: JobDetailViewProps) {
  const { t } = useT();
  const addressText = formatAddress(data.companyAddress);
  const hasContact =
    Boolean(data.contactEmail?.trim()) ||
    Boolean(data.contactPhone?.trim()) ||
    Boolean(data.contactWebsite?.trim());

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TealHeader paddingBottom={70} contentStyle={styles.headRow}>
          <PressableScale
            onPress={onBack}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.backBtn,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Icon
              name={isPreview ? 'visibility' : 'back'}
              size={18}
              color={colors.white}
            />
            <Text style={styles.backText}>
              {isPreview ? t('preview') : t('back')}
            </Text>
          </PressableScale>

          {isPreview ? (
            <PressableScale
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel={t('close')}
              style={styles.glassCircle}
            >
              <Icon name="close" size={20} color={colors.white} />
            </PressableScale>
          ) : (
            <FavHeart
              active={isFavourite}
              onPress={() => onToggleFavourite?.()}
              glass
              accessibilityLabel={data.title}
            />
          )}
        </TealHeader>

        <View style={[styles.detailCard, shadows.float]}>
          <View style={styles.topRow}>
            <View style={styles.chipsWrap}>
              {data.jobTypes.map(jt => (
                <Chip key={jt._id} label={jt.name} variant="teal" />
              ))}
            </View>
            <CompanyLogo
              name={data.companyName}
              logoUrl={data.companyLogo?.url}
              size={52}
              style={styles.logoOffset}
            />
          </View>

          <Text style={styles.jobTitle} numberOfLines={2}>
            {data.title}
          </Text>

          <View style={styles.companyRow}>
            <Icon name="business" size={18} color={colors.teal} />
            <Text style={styles.companyName}>{data.companyName}</Text>
          </View>

          {addressText ? (
            <View style={styles.addrWrap}>
              <ContactRow
                icon="location"
                label={t('address')}
                value={addressText}
                greyTile
                preserveLabelCase
              />
            </View>
          ) : null}
        </View>

        <View style={styles.content}>
          {hasContact ? (
            <>
              <Text style={styles.sec}>{t('contact')}</Text>
              <View style={[styles.card, shadows.card]}>
                {data.contactEmail?.trim() ? (
                  <ContactRow
                    icon="email"
                    label={t('email')}
                    value={data.contactEmail}
                    onPress={() =>
                      openEmail(data.contactEmail, { jobTitle: data.title })
                    }
                  />
                ) : null}
                {data.contactPhone?.trim() ? (
                  <ContactRow
                    icon="phone"
                    label={t('phone')}
                    value={data.contactPhone}
                    onPress={() => openPhone(data.contactPhone)}
                  />
                ) : null}
                {data.contactWebsite?.trim() ? (
                  <ContactRow
                    icon="web"
                    label={t('website')}
                    value={displayWebsite(data.contactWebsite)}
                    onPress={() => openWebsite(data.contactWebsite)}
                  />
                ) : null}
              </View>
            </>
          ) : null}

          {data.description?.trim() ? (
            <>
              <Text style={styles.sec}>{t('description')}</Text>
              <RichTextView html={data.description} />
            </>
          ) : null}

          {data.images && data.images.length > 0 ? (
            <>
              <View style={styles.secRow}>
                <Text style={styles.secNoMargin}>{t('gallery')}</Text>
                <Text style={styles.secCount}>
                  {data.images.length === 1
                    ? t('imageCountSingular')
                    : t('imageCountPlural', { count: data.images.length })}
                </Text>
              </View>
              <GalleryGrid images={data.images} />
            </>
          ) : null}

          {data.documents && data.documents.length > 0 ? (
            <>
              <View style={styles.secRow}>
                <Text style={styles.secNoMargin}>{t('documents')}</Text>
                <Text style={styles.secCount}>
                  {data.documents.length === 1
                    ? t('fileCountSingular')
                    : t('fileCountPlural', { count: data.documents.length })}
                </Text>
              </View>
              <DocumentList documents={data.documents} />
            </>
          ) : null}

          <Text style={styles.sec}>{t('companySection')}</Text>
          <PressableScale
            onPress={onOpenCompany}
            disabled={!onOpenCompany}
            style={({ pressed }) => [
              styles.miniCompany,
              shadows.card,
              pressed && onOpenCompany && { opacity: 0.88 },
            ]}
          >
            <CompanyLogo
              name={data.companyName}
              logoUrl={data.companyLogo?.url}
              size={48}
            />
            <View style={styles.miniInfo}>
              <Text style={styles.miniName}>{data.companyName}</Text>
              {data.companyCitiesText ? (
                <Text style={styles.miniCities}>{data.companyCitiesText}</Text>
              ) : null}
            </View>
            {onOpenCompany ? (
              <View style={styles.profileLink}>
                <Text style={styles.profileLinkText}>{t('profileShort')}</Text>
                <Icon name="arrow" size={18} color={colors.teal} />
              </View>
            ) : null}
          </PressableScale>
        </View>
      </ScrollView>

      {bottomBar}
    </View>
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
    paddingBottom: 24,
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.glassSubtle,
    paddingVertical: 7,
    paddingRight: 14,
    paddingLeft: 10,
    borderRadius: radii.md,
    minHeight: 36,
  },
  backText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.white,
  },
  glassCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailCard: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    marginTop: -48,
    marginHorizontal: 16,
    padding: 18,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  chipsWrap: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  logoOffset: {
    marginTop: -4,
  },
  jobTitle: {
    fontFamily: fonts.extraBold,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.2,
    color: colors.n900,
    marginTop: 6,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  companyName: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.teal,
    flex: 1,
  },
  addrWrap: {
    marginTop: 10,
  },
  content: {
    paddingHorizontal: 16,
  },
  sec: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.n800,
    marginTop: 24,
    marginBottom: 12,
  },
  secRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 12,
  },
  secNoMargin: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.n800,
  },
  secCount: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.n500,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  miniCompany: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  miniInfo: {
    flex: 1,
    minWidth: 0,
  },
  miniName: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.n900,
  },
  miniCities: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.n500,
    marginTop: 2,
  },
  profileLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  profileLinkText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.teal,
  },
});
