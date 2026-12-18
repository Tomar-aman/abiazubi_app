import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import type { StoredFile } from '../api/types';
import { resolveMediaUrl } from '../config/env';
import { colors, fonts, radii, shadows } from '../theme/tokens';
import { getDocumentKind } from '../utils/format';
import { Icon } from './Icon';
import { PressableScale } from './motion';

interface DocumentListProps {
  documents: StoredFile[];
}

export function DocumentList({ documents }: DocumentListProps) {
  if (!documents || documents.length === 0) {
    return null;
  }

  return (
    <View style={[styles.card, shadows.card]}>
      {documents.map((doc, idx) => {
        const kind = getDocumentKind(doc);
        const isLast = idx === documents.length - 1;
        return (
          <PressableScale
            key={`${doc.url}-${idx}`}
            onPress={() => {
              const target = resolveMediaUrl(doc.url);
              if (target) {
                Linking.openURL(target).catch(() => undefined);
              }
            }}
            style={({ pressed }) => [
              styles.row,
              !isLast && styles.rowBorder,
              pressed && { opacity: 0.78 },
            ]}
          >
            <View
              style={[
                styles.badge,
                kind === 'pdf' ? styles.badgePdf : styles.badgeWord,
              ]}
            >
              <Icon
                name={kind === 'pdf' ? 'pdf' : 'document'}
                size={20}
                color={kind === 'pdf' ? colors.danger : colors.wordBlue}
              />
            </View>
            <View style={styles.nameWrap}>
              <Text style={styles.name} numberOfLines={1}>
                {doc.name}
              </Text>
              <Text style={styles.kind}>{kind === 'pdf' ? 'PDF' : 'Word'}</Text>
            </View>
            <View style={styles.dlBtn}>
              <Icon name="download" size={18} color={colors.teal} />
            </View>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.n100,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  badgePdf: {
    backgroundColor: colors.dangerTint,
  },
  badgeWord: {
    backgroundColor: colors.wordTint,
  },
  nameWrap: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.n800,
  },
  kind: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.n500,
    marginTop: 1,
  },
  dlBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.tealTint,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
