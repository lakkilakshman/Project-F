// Mock for firebase-admin (used in Cloud Functions source files)
const firestore = jest.fn(() => ({
  collection: jest.fn(() => ({
    doc: jest.fn(() => ({
      update: jest.fn(),
      get: jest.fn(),
    })),
  })),
}));
firestore.Timestamp = { fromDate: jest.fn((d) => d) };
firestore.FieldValue = { serverTimestamp: jest.fn(() => new Date()) };

const messaging = jest.fn(() => ({
  send: jest.fn(),
}));

module.exports = { firestore, messaging, initializeApp: jest.fn() };
