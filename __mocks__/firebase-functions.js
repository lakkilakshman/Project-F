// Mock for firebase-functions (used in Cloud Functions source files)
const logger = { warn: jest.fn(), info: jest.fn(), error: jest.fn() };

const https = {
  onCall: (fn) => fn,
  HttpsError: class HttpsError extends Error {
    constructor(code, message) { super(message); this.code = code; }
  },
};

const firestore = (path) => ({
  document: () => ({ onUpdate: (fn) => fn }),
});
firestore.document = () => ({ onUpdate: (fn) => fn });

module.exports = { https, firestore, logger };
