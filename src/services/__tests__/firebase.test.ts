/**
 * Unit tests for src/services/firebase.ts
 * Requirements: 2.2
 *
 * Verifies:
 * 1. Importing firebase.ts does not throw
 * 2. auth, db, storage exports are defined (not null/undefined)
 * 3. messaging is null on native (Platform.OS = 'ios')
 */

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      extra: {
        FIREBASE_API_KEY: 'test-api-key',
        FIREBASE_AUTH_DOMAIN: 'test.firebaseapp.com',
        FIREBASE_PROJECT_ID: 'test-project',
        FIREBASE_STORAGE_BUCKET: 'test.appspot.com',
        FIREBASE_MESSAGING_SENDER_ID: '123456789',
        FIREBASE_APP_ID: '1:123456789:web:abcdef',
      },
    },
  },
}));

jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

const mockApp = { name: '[DEFAULT]' };
const mockAuth = { currentUser: null };
const mockDb = { type: 'firestore' };
const mockStorage = { bucket: 'test.appspot.com' };

jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(() => mockApp),
  getApps: jest.fn(() => []),
  getApp: jest.fn(() => mockApp),
}));

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => mockAuth),
}));

jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(() => mockDb),
}));

jest.mock('firebase/storage', () => ({
  getStorage: jest.fn(() => mockStorage),
}));

jest.mock('firebase/messaging', () => ({
  getMessaging: jest.fn(() => ({ app: mockApp })),
}));

describe('firebase.ts initialisation', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let firebaseModule: any;

  beforeAll(() => {
    // require() works in Jest's CommonJS transform environment
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    firebaseModule = require('../firebase');
  });

  it('imports without throwing', () => {
    expect(firebaseModule).toBeDefined();
  });

  it('exports auth and it is defined', () => {
    expect(firebaseModule.auth).toBeDefined();
    expect(firebaseModule.auth).not.toBeNull();
  });

  it('exports db and it is defined', () => {
    expect(firebaseModule.db).toBeDefined();
    expect(firebaseModule.db).not.toBeNull();
  });

  it('exports storage and it is defined', () => {
    expect(firebaseModule.storage).toBeDefined();
    expect(firebaseModule.storage).not.toBeNull();
  });

  it('exports messaging as null on native (Platform.OS = ios)', () => {
    expect(firebaseModule.messaging).toBeNull();
  });
});
