import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  WebView,
  WebViewMessageEvent,
  WebViewProps,
} from 'react-native-webview';
import { useT } from '../i18n';
import { colors, fonts, radii } from '../theme/tokens';
import { htmlToPlainText } from '../utils/format';
import { Button } from './Button';
import { Icon } from './Icon';
import { AnimatedModal, PressableScale } from './motion';

const RichWebView = WebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebView> }
>;

const MAX_PLAIN_CHARS = 2000;

interface RichTextSheetProps {
  visible: boolean;
  initialHtml: string;
  onClose: () => void;
  onApply: (html: string) => void;
}

function sanitizeEditorHtml(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\s(style|class|id)="[^"]*"/gi, '')
    .replace(/<div>/gi, '<p>')
    .replace(/<\/div>/gi, '</p>')
    .trim();
}

export function RichTextSheet({
  visible,
  initialHtml,
  onClose,
  onApply,
}: RichTextSheetProps) {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const webRef = useRef<WebView>(null);
  const [html, setHtml] = useState(initialHtml);
  const [activeMarks, setActiveMarks] = useState({
    bold: false,
    italic: false,
    underline: false,
    ul: false,
    ol: false,
  });

  useEffect(() => {
    if (visible) {
      setHtml(initialHtml);
    }
  }, [visible, initialHtml]);

  const plainLength = useMemo(() => htmlToPlainText(html).length, [html]);
  const isOverLimit = plainLength > MAX_PLAIN_CHARS;

  const editorHtmlDoc = useMemo(() => {
    const escaped = JSON.stringify(initialHtml || '');
    return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Poppins', sans-serif; color: #4A5568; font-size: 13px; line-height: 1.65; background: #fff; }
  #editor { min-height: 220px; padding: 12px 14px; outline: none; }
  #editor p { margin: 0 0 10px; }
  #editor ul, #editor ol { margin: 0 0 10px; padding-left: 18px; }
  #editor li { margin-bottom: 3px; }
  #editor a { color: ${colors.teal}; }
</style>
</head>
<body>
<div id="editor" contenteditable="true"></div>
<script>
  const ed = document.getElementById('editor');
  ed.innerHTML = ${escaped} || '<p></p>';
  function emit() {
    window.ReactNativeWebView.postMessage(JSON.stringify({
      type: 'change',
      html: ed.innerHTML,
      marks: {
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        ul: document.queryCommandState('insertUnorderedList'),
        ol: document.queryCommandState('insertOrderedList')
      }
    }));
  }
  ed.addEventListener('input', emit);
  document.addEventListener('selectionchange', emit);
  window.execFmt = function(cmd, val) {
    ed.focus();
    document.execCommand(cmd, false, val || null);
    emit();
  };
</script>
</body>
</html>`;
  }, [initialHtml]);

  const exec = (cmd: string, val?: string) => {
    const arg = val ? JSON.stringify(val) : 'null';
    webRef.current?.injectJavaScript(`window.execFmt('${cmd}', ${arg}); true;`);
  };

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data);
      if (payload.type === 'change') {
        setHtml(sanitizeEditorHtml(payload.html || ''));
        if (payload.marks) {
          setActiveMarks(payload.marks);
        }
      }
    } catch {
      // ignore malformed messages
    }
  };

  return (
    <AnimatedModal
      visible={visible}
      variant="sheet"
      keyboardAvoiding
      overlayStyle={styles.overlay}
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.sheet,
          { paddingBottom: Math.max(insets.bottom, 16) + 12 },
        ]}
      >
        <View style={styles.handle} />
        <View style={styles.headerRow}>
          <Text style={styles.title}>{t('editDescription')}</Text>
          <PressableScale
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('close')}
            style={styles.closeCircle}
          >
            <Icon name="close" size={18} color={colors.n700} />
          </PressableScale>
        </View>

        <View style={styles.editorBox}>
          <View style={styles.toolbar}>
            <PressableScale
              onPress={() => exec('bold')}
              style={[styles.tbBtn, activeMarks.bold && styles.tbBtnOn]}
            >
              <Text
                style={[styles.tbText, activeMarks.bold && styles.tbTextOn]}
              >
                B
              </Text>
            </PressableScale>
            <PressableScale
              onPress={() => exec('italic')}
              style={[styles.tbBtn, activeMarks.italic && styles.tbBtnOn]}
            >
              <Text
                style={[
                  styles.tbText,
                  styles.italic,
                  activeMarks.italic && styles.tbTextOn,
                ]}
              >
                I
              </Text>
            </PressableScale>
            <PressableScale
              onPress={() => exec('underline')}
              style={[styles.tbBtn, activeMarks.underline && styles.tbBtnOn]}
            >
              <Text
                style={[
                  styles.tbText,
                  styles.underline,
                  activeMarks.underline && styles.tbTextOn,
                ]}
              >
                U
              </Text>
            </PressableScale>
            <PressableScale
              onPress={() => exec('insertUnorderedList')}
              style={[styles.tbBtn, activeMarks.ul && styles.tbBtnOn]}
            >
              <Text style={[styles.tbText, activeMarks.ul && styles.tbTextOn]}>
                •
              </Text>
            </PressableScale>
            <PressableScale
              onPress={() => exec('insertOrderedList')}
              style={[styles.tbBtn, activeMarks.ol && styles.tbBtnOn]}
            >
              <Text style={[styles.tbText, activeMarks.ol && styles.tbTextOn]}>
                1.
              </Text>
            </PressableScale>
          </View>

          <View style={styles.webWrap}>
            <RichWebView
              ref={webRef}
              originWhitelist={['*']}
              source={{ html: editorHtmlDoc }}
              onMessage={handleMessage}
              keyboardDisplayRequiresUserAction={false}
              hideKeyboardAccessoryView
              style={styles.webview}
            />
          </View>
        </View>

        <View style={styles.counterRow}>
          <Text style={styles.errorHint}>
            {isOverLimit ? t('maxDescriptionError') : ''}
          </Text>
          <Text style={[styles.counter, isOverLimit && styles.counterErr]}>
            {plainLength} / {MAX_PLAIN_CHARS}
          </Text>
        </View>

        <View style={styles.btns}>
          <Button
            label={t('cancel')}
            variant="neutral"
            onPress={onClose}
            style={styles.btnHalf}
          />
          <Button
            label={t('apply')}
            variant="primary"
            disabled={isOverLimit}
            onPress={() => onApply(sanitizeEditorHtml(html))}
            leftIcon={<Icon name="check" size={20} color={colors.white} />}
            style={[styles.btnHalf, styles.btnPrimaryHeight]}
          />
        </View>
      </View>
    </AnimatedModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '86%',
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 20,
    color: colors.n900,
  },
  closeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.n100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editorBox: {
    flex: 1,
    marginTop: 16,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.teal,
    overflow: 'hidden',
    backgroundColor: colors.white,
  },
  toolbar: {
    flexDirection: 'row',
    gap: 4,
    padding: 8,
    backgroundColor: colors.n50,
    borderBottomWidth: 1,
    borderBottomColor: colors.n200,
  },
  tbBtn: {
    width: 34,
    height: 32,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tbBtnOn: {
    backgroundColor: colors.white,
  },
  tbText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.n700,
  },
  tbTextOn: {
    color: colors.teal,
  },
  italic: {
    fontStyle: 'italic',
  },
  underline: {
    textDecorationLine: 'underline',
  },
  webWrap: {
    flex: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: colors.white,
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  errorHint: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.danger,
  },
  counter: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.n500,
  },
  counterErr: {
    color: colors.danger,
    fontFamily: fonts.semiBold,
  },
  btns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  btnHalf: {
    flex: 1,
    height: 52,
  },
  btnPrimaryHeight: {
    height: 52,
  },
});
