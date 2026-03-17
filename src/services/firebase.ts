import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'placeholder-api-key',
  authDomain: 'placeholder.firebaseapp.com',
  projectId: 'placeholder-project',
  storageBucket: 'placeholder.appspot.com',
  messagingSenderId: '000000000000',
  appId: '1:000000000000:web:placeholder',
};

const app: FirebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db: Firestore = getFirestore(app);
export const storage: FirebaseStorage = getStorage(app);

// Auth is initialized lazily on first call to avoid crashing on
// React Native new architecture where the native auth module loads async
let _auth: ReturnType<typeof import('firebase/auth').getAuth> | null = null;

export function getFirebaseAuth() {
  if (_auth) return _auth;
  const { getAuth } = require('firebase/auth');
  _auth = getAuth(app);
  return _auth!;
}

// Proxy so existing code using `auth.currentUser` etc still works
export const auth = new Proxy({} as ReturnType<typeof import('firebase/auth').getAuth>, {
  get(_t, prop) {
    return (getFirebaseAuth() as any)[prop];
  },
});

export const messaging = null;
export default app;
