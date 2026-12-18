import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import type { StoredFile } from '../api/types';
import { resolveMediaUrl } from '../config/env';
import { useT } from '../i18n';
import { colors, fonts, radii } from '../theme/tokens';
import { getDocumentKind } from '../utils/format';
import { FormCard } from './FormComponents';
import { Icon } from './Icon';
import { PressableScale } from './motion';

export function ImagesUploadCard({
  images,
  uploading,
  onUpload,
  onRemove,
  maxImages = 20,
  noMargin = false,
}: {
  images: StoredFile[];
  uploading: boolean;
  onUpload: () => void;
  onRemove: (index: number) => void;
  maxImages?: number;
  noMargin?: boolean;
}) {
  const { t } = useT();

  return (
    <FormCard
      icon="image"
      title={t('images')}
      style={noMargin ? styles.noMargin : undefined}
    >
      <View style={styles.thumbs}>
        {images.map((img, idx) => (
          <View key={`${img.url}-${idx}`} style={styles.thumbTile}>
            <Image
              source={{ uri: resolveMediaUrl(img.url) }}
              style={styles.thumbImg}
              resizeMode="cover"
            />
            <PressableScale
              onPress={() => onRemove(idx)}
              hitSlop={6}
              accessibilityRole="button"
              style={styles.removeBadge}
            >
              <Icon name="close" size={14} color={colors.white} />
            </PressableScale>
          </View>
        ))}

        {images.length < maxImages ? (
          <PressableScale
            onPress={onUpload}
            disabled={uploading}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.addTile,
              pressed && { opacity: 0.78 },
            ]}
          >
            {uploading ? (
              <ActivityIndicator size="small" color={colors.teal} />
            ) : (
              <>
                <Icon name="upload" size={20} color={colors.teal} />
                <Text style={styles.addTileText}>{t('upload')}</Text>
              </>
            )}
          </PressableScale>
        ) : null}
      </View>
    </FormCard>
  );
}

export function DocumentsUploadCard({
  documents,
  uploading,
  onUpload,
  onRemove,
  maxDocs = 20,
  noMargin = false,
}: {
  documents: StoredFile[];
  uploading: boolean;
  onUpload: () => void;
  onRemove: (index: number) => void;
  maxDocs?: number;
  noMargin?: boolean;
}) {
  const { t } = useT();

  return (
    <FormCard
      icon="attach"
      title={t('documents')}
      style={noMargin ? styles.noMargin : undefined}
    >
      {documents.length > 0 ? (
        <View style={styles.docListBox}>
          {documents.map((doc, idx) => {
            const kind = getDocumentKind(doc);
            const isLast = idx === documents.length - 1;
            return (
              <View
                key={`${doc.url}-${idx}`}
                style={[styles.docRow, !isLast && styles.docBorder]}
              >
                <View
                  style={[
                    styles.docBadge,
                    kind === 'pdf' ? styles.docBadgePdf : styles.docBadgeWord,
                  ]}
                >
                  <Icon
                    name={kind === 'pdf' ? 'pdf' : 'document'}
                    size={20}
                    color={kind === 'pdf' ? colors.danger : colors.wordBlue}
                  />
                </View>
                <View style={styles.docInfo}>
                  <Text style={styles.docName} numberOfLines={1}>
                    {doc.name}
                  </Text>
                  <Text style={styles.docKind}>
                    {kind === 'pdf' ? 'PDF' : 'Word'}
                  </Text>
                </View>
                <PressableScale
                  onPress={() => onRemove(idx)}
                  hitSlop={6}
                  accessibilityRole="button"
                  style={styles.delIconBtn}
                >
                  <Icon name="close" size={16} color={colors.danger} />
                </PressableScale>
              </View>
            );
          })}
        </View>
      ) : null}

      {documents.length < maxDocs ? (
        <PressableScale
          onPress={onUpload}
          disabled={uploading}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.uploadBox,
            documents.length > 0 && styles.uploadBoxMargin,
            pressed && { opacity: 0.78 },
          ]}
        >
          {uploading ? (
            <ActivityIndicator size="small" color={colors.teal} />
          ) : (
            <Icon name="upload" size={20} color={colors.teal} />
          )}
          <Text style={styles.uploadBoxText}>
            {uploading ? t('uploading') : t('uploadDocumentBtn')}
          </Text>
        </PressableScale>
      ) : null}
    </FormCard>
  );
}

const styles = StyleSheet.create({
  noMargin: {
    marginBottom: 0,
  },
  thumbs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  thumbTile: {
    width: '31.5%',
    aspectRatio: 1,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.n100,
    position: 'relative',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  removeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.overlayDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTile: {
    width: '31.5%',
    aspectRatio: 1,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.teal,
    backgroundColor: colors.tealUploadBg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addTileText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.teal,
  },
  docListBox: {
    borderWidth: 1,
    borderColor: colors.n200,
    borderRadius: radii.xl,
    paddingHorizontal: 12,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  docBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.n100,
  },
  docBadge: {
    width: 40,
    height: 40,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docBadgePdf: {
    backgroundColor: colors.dangerTint,
  },
  docBadgeWord: {
    backgroundColor: colors.wordTint,
  },
  docInfo: {
    flex: 1,
    minWidth: 0,
  },
  docName: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.n800,
  },
  docKind: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.n500,
  },
  delIconBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.lg,
    backgroundColor: colors.dangerTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.teal,
    backgroundColor: colors.tealUploadBg,
    borderRadius: radii.xl,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  uploadBoxMargin: {
    marginTop: 10,
  },
  uploadBoxText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.teal,
  },
});
