/* eslint-env jest */
jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(k => Promise.resolve(store.has(k) ? store.get(k) : null)),
      setItem: jest.fn((k, v) => Promise.resolve(void store.set(k, v))),
      removeItem: jest.fn(k => Promise.resolve(void store.delete(k))),
    },
  };
});
jest.mock('react-native-keychain', () => ({
  ACCESSIBLE: { AFTER_FIRST_UNLOCK: 'AfterFirstUnlock' },
  getGenericPassword: jest.fn(() => Promise.resolve(false)),
  setGenericPassword: jest.fn(() => Promise.resolve(true)),
  resetGenericPassword: jest.fn(() => Promise.resolve(true)),
}));
jest.mock('react-native-localize', () => ({
  getLocales: () => [{ languageCode: 'de', countryCode: 'DE', languageTag: 'de-DE', isRTL: false }],
  addEventListener: jest.fn(() => ({ remove: jest.fn() })),
}));
jest.mock('react-native-image-picker', () => ({ launchImageLibrary: jest.fn(), launchCamera: jest.fn() }));
jest.mock('@react-native-documents/picker', () => ({ pick: jest.fn(), types: {}, errorCodes: {}, isErrorWithCode: () => false }));
jest.mock('react-native-webview', () => ({ WebView: 'WebView', default: 'WebView' }));
jest.mock('react-native-linear-gradient', () => 'LinearGradient');
